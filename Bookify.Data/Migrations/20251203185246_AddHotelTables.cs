using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Bookify.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddHotelTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "rooms",
                columns: table => new
                {
                    room_id = table.Column<int>(type: "int", nullable: false),
                    room_type = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: false),
                    Rstatus = table.Column<string>(type: "varchar(10)", unicode: false, maxLength: 10, nullable: false),
                    price = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__rooms__19675A8A1B19382A", x => x.room_id);
                });

            migrationBuilder.CreateTable(
                name: "useres",
                columns: table => new
                {
                    UserId = table.Column<int>(type: "int", nullable: false),
                    UserName = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: false),
                    EPassword = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: false),
                    email = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: false),
                    User_Role = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: true, defaultValue: "client")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__useres__1788CC4C71AF9825", x => x.UserId);
                });

            migrationBuilder.CreateTable(
                name: "guests",
                columns: table => new
                {
                    Gid = table.Column<int>(type: "int", nullable: false),
                    phone = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false),
                    fullname = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__guests__C51E1336E0A3513D", x => x.Gid);
                    table.ForeignKey(
                        name: "FK__guests__UserId__3A81B327",
                        column: x => x.UserId,
                        principalTable: "useres",
                        principalColumn: "UserId");
                });

            migrationBuilder.CreateTable(
                name: "Booking",
                columns: table => new
                {
                    Booking_id = table.Column<int>(type: "int", nullable: false),
                    room_id = table.Column<int>(type: "int", nullable: false),
                    Gid = table.Column<int>(type: "int", nullable: false),
                    check_in = table.Column<DateOnly>(type: "date", nullable: false),
                    check_out = table.Column<DateOnly>(type: "date", nullable: false),
                    Booking_status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__Booking__35AAE1F87D52CC86", x => x.Booking_id);
                    table.ForeignKey(
                        name: "FK__Booking__Gid__412EB0B6",
                        column: x => x.Gid,
                        principalTable: "guests",
                        principalColumn: "Gid");
                    table.ForeignKey(
                        name: "FK__Booking__room_id__4222D4EF",
                        column: x => x.room_id,
                        principalTable: "rooms",
                        principalColumn: "room_id");
                });

            migrationBuilder.CreateTable(
                name: "Payment",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BookingId = table.Column<int>(type: "int", nullable: false),
                    StripePaymentIntentId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    PaymentDate = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "(getdate())")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__Payment__3214EC07C5BB2888", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Payment_Booking",
                        column: x => x.BookingId,
                        principalTable: "Booking",
                        principalColumn: "Booking_id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_Booking_Gid",
                table: "Booking",
                column: "Gid");

            migrationBuilder.CreateIndex(
                name: "IX_Booking_room_id",
                table: "Booking",
                column: "room_id");

            migrationBuilder.CreateIndex(
                name: "IX_guests_UserId",
                table: "guests",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Payment_BookingId",
                table: "Payment",
                column: "BookingId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Payment");

            migrationBuilder.DropTable(
                name: "Booking");

            migrationBuilder.DropTable(
                name: "guests");

            migrationBuilder.DropTable(
                name: "rooms");

            migrationBuilder.DropTable(
                name: "useres");
        }
    }
}
