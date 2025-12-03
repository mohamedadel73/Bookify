document.addEventListener('DOMContentLoaded', function() {
  const buttons = Array.from(document.querySelectorAll('.filter-option'));
  const cards = Array.from(document.querySelectorAll('.room-card-full'));

  function parseAmenities(str){
    if(!str) return [];
    return str.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  }

  function applyFilters(){
    const activeFilters = buttons.filter(b => b.classList.contains('active')).map(b => b.dataset.filter);
    if(activeFilters.length === 0){
      cards.forEach(c => c.style.display = '');
      return;
    }

    cards.forEach(card => {
      const amenities = parseAmenities(card.dataset.amenities || '');
      // show card only if it matches ALL active filters
      const matchesAll = activeFilters.every(f => amenities.indexOf(f) !== -1);
      card.style.display = matchesAll ? '' : 'none';
    });
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', function(e){
      btn.classList.toggle('active');
      applyFilters();
    });
  });

  // optional: expose a clear filters function on window
  window.clearRoomFilters = function(){
    buttons.forEach(b => b.classList.remove('active'));
    applyFilters();
  };
  /* --- Date validation, max limits, nights calculation for check-in / check-out --- */

  function toDateISO(input) {
    return input ? new Date(input + 'T00:00:00') : null;
  }

  const checkin = document.querySelector('#checkin, #check-in, input[name="checkin"], input[name="check-in"]');
  const checkout = document.querySelector('#checkout, #check-out, input[name="checkout"], input[name="check-out"]');
  const searchBtn = document.querySelector('.filter-btn');
  const dateError = document.getElementById('date-error');
  const nightsDisplay = document.getElementById('nights-display');

  function todayISO(){
    const d = new Date();
    d.setHours(0,0,0,0);
    return d;
  }

  function addDays(date, days){
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
  }

  function formatDateInput(date){
    const y = date.getFullYear();
    const m = String(date.getMonth()+1).padStart(2,'0');
    const dd = String(date.getDate()).padStart(2,'0');
    return `${y}-${m}-${dd}`;
  }

  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  const MAX_CHECKIN_DAYS = 365; // user cannot pick a check-in more than this many days from today
  const MAX_STAY_DAYS = 30; // maximum allowed stay length in days

  const globalCheckinMaxDate = addDays(todayISO(), MAX_CHECKIN_DAYS);
  const globalCheckoutMaxDate = addDays(globalCheckinMaxDate, MAX_STAY_DAYS);

  function clampDate(d, min, max){
    if(!d) return null;
    if(min && d < min) return new Date(min.getTime());
    if(max && d > max) return new Date(max.getTime());
    return d;
  }

  function showDateError(msg, field){
    if(dateError){ dateError.textContent = msg; dateError.style.display = 'inline-block'; }
    // highlight problematic field
    [checkin, checkout].forEach(i => { if(i) i.classList.remove('input-error'); });
    if(field && field.classList) field.classList.add('input-error');
    if(searchBtn) searchBtn.disabled = true;
  }

  function hideDateError(){
    if(dateError){ dateError.textContent = ''; dateError.style.display = 'none'; }
    [checkin, checkout].forEach(i => { if(i) i.classList.remove('input-error'); });
    if(searchBtn) searchBtn.disabled = false;
  }

  function updateNightsDisplay(){
    if(!nightsDisplay) return;
    if(!checkin || !checkout) { nightsDisplay.textContent = ''; return; }
    const ci = checkin.value ? toDateISO(checkin.value) : null;
    const co = checkout.value ? toDateISO(checkout.value) : null;
    if(ci && co){
      const nights = Math.round((co.getTime() - ci.getTime()) / MS_PER_DAY);
      if(nights > 0){
        nightsDisplay.textContent = `${nights} ${nights === 1 ? 'night' : 'nights'}`;
      } else {
        nightsDisplay.textContent = '';
      }
    } else if(ci && !co){
      nightsDisplay.textContent = 'Select check-out';
    } else {
      nightsDisplay.textContent = '';
    }
  }

  function validateDates(){
    if(!checkin || !checkout) return true;

    const ci = checkin.value ? toDateISO(checkin.value) : null;
    const co = checkout.value ? toDateISO(checkout.value) : null;
    const now = todayISO();

    // check-in cannot be in the past
    if(ci && ci < now){
      showDateError('Check-in cannot be in the past.', checkin);
      updateNightsDisplay();
      return false;
    }

    // check-in cannot be too far in the future
    if(ci && ci > globalCheckinMaxDate){
      showDateError('Check-in cannot be more than 1 year from today.', checkin);
      updateNightsDisplay();
      return false;
    }

    // check-out must be after check-in
    if(ci && co && co <= ci){
      showDateError('Check-out must be after check-in.', checkout);
      updateNightsDisplay();
      return false;
    }

    // check-out cannot be too far (maximum stay limit / global max)
    if(co && co > globalCheckoutMaxDate){
      showDateError('Check-out exceeds the maximum allowed date.', checkout);
      updateNightsDisplay();
      return false;
    }

    // if both provided, also ensure stay is not longer than MAX_STAY_DAYS
    if(ci && co){
      const nights = Math.round((co.getTime() - ci.getTime()) / MS_PER_DAY);
      if(nights > MAX_STAY_DAYS){
        showDateError(`Maximum stay is ${MAX_STAY_DAYS} nights.`, checkout);
        updateNightsDisplay();
        return false;
      }
    }

    hideDateError();
    updateNightsDisplay();
    return true;
  }

  // initialize min/max attributes
  if(checkin){
    checkin.min = formatDateInput(todayISO());
    checkin.max = formatDateInput(globalCheckinMaxDate);
    checkin.addEventListener('change', function(){
      const ci = checkin.value ? toDateISO(checkin.value) : null;
      if(checkout){
        // min is checkin + 1 day
        const minCo = ci ? addDays(ci, 1) : addDays(todayISO(), 1);
        // default max is ci + MAX_STAY_DAYS, but never exceed globalCheckoutMaxDate
        const desiredMax = ci ? addDays(ci, MAX_STAY_DAYS) : addDays(todayISO(), MAX_STAY_DAYS + MAX_CHECKIN_DAYS);
        const clamped = clampDate(desiredMax, null, globalCheckoutMaxDate);
        checkout.min = formatDateInput(minCo);
        checkout.max = formatDateInput(clamped);

        // if current checkout is before min or after max, adjust it
        if(checkout.value){
          const cv = toDateISO(checkout.value);
          if(cv <= (ci || todayISO()) || cv > clamped){
            checkout.value = formatDateInput(minCo);
          }
        }
      }
      validateDates();
    });
  }

  if(checkout){
    // default: earliest tomorrow, max is globalCheckoutMaxDate
    checkout.min = formatDateInput(addDays(todayISO(), 1));
    checkout.max = formatDateInput(globalCheckoutMaxDate);
    checkout.addEventListener('change', function(){
      validateDates();
    });
  }

  // validate on search click
  if(searchBtn){
    searchBtn.addEventListener('click', function(e){
      if(!validateDates()){
        e.preventDefault();
        // focus problematic field
        if(checkin && checkin.value && checkout && toDateISO(checkout.value) <= toDateISO(checkin.value)){
          checkout.focus();
        } else if(checkin && toDateISO(checkin.value) < todayISO()){
          checkin.focus();
        }
      }
    });
  }

  // also attach validation to any form that contains the date inputs (e.g., room detail booking form)
  const relatedForm = (checkin && checkin.closest('form')) || (checkout && checkout.closest('form'));
  if(relatedForm){
    relatedForm.addEventListener('submit', function(e){
      if(!validateDates()){
        e.preventDefault();
        // focus the first invalid field
        if(checkin && toDateISO(checkin.value) < todayISO()) checkin.focus();
        else if(checkout && checkin && toDateISO(checkout.value) <= toDateISO(checkin.value)) checkout.focus();
      }
    });
  }
});

