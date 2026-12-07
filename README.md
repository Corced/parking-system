# Classic Parking System

A TypeScript console application designed to help manage vehicle parking data in a structured way. The application provides Create, Read, Update, Delete, and Search features to make recording and managing vehicle information easier.

## Application Features

- **Create:** Adds new vehicle data (Menu [1] Vehicle Check-In).
- **Update:** Updates vehicle duration, recalculates final fee, and frees the parking slot (Menu [2] Vehicle Check-Out).
- **Read:** Displays all active parked vehicles and a parking summary & revenue report (Menu [3] View Parked Vehicles List and Menu [5] Parking Summary & Revenue Report).
- **Search:** Searches vehicle records by case-insensitive license plate keyword with Vehicle Type and Parking Status filters (Menu [4] Search Vehicle by License Plate).
- **Delete:** Deletes a parking record by ID with `Y/N` confirmation (Menu [6] Delete / Cancel Parking Record).

## Development Status

| Progress | Feature | Status |
|---|---|---|
| 1 | Repository setup, README, initial report | Done |
| 2 | `ParkingRecord` data structure, main menu (`while` + `switch`), flowchart | Done |
| 3 | [1] Vehicle Check-In, input validation, fee calculation | Done |
| 4 | [3] View Parked Vehicles List, [5] Parking Summary & Revenue Report, ISO 5807 flowchart | Done |
| 5 | [2] Vehicle Check-Out (`handleVehicleCheckOut`), [6] Delete / Cancel Parking Record (`handleDeleteRecord`) | Done |
| 6 | [4] Search Vehicle by License Plate (`handleSearchPlate`), keyword + secondary filters, aligned results table | Done |
| 7 | Final code audit, Chapter I–III report finalization, GitHub contribution evidence, release to `main` | Done |

All core CRUD and Search features (Options [1]–[6] and [0] Exit) and final documentation are complete.

### Progress 5 Completed Checklist
- [x] **[2] Vehicle Check-Out (`handleVehicleCheckOut`)** — Lookup active vehicle by ID/plate (`find()`), optional duration & fee recalculation, release parking slot (`isParked = false`), and print check-out receipt (Progress 5)
- [x] **[6] Delete / Cancel Parking Record (`handleDeleteRecord`)** — List stored records with indexed `for` loop, locate record via `findIndex()`, confirm (`Y/N`), and remove via `splice()` (Progress 5)

### Progress 6 Completed Checklist
- [x] **[4] Search Vehicle by License Plate (`handleSearchPlate`)** — Case-insensitive partial license plate search combined with Vehicle Type (`Motorcycle` / `Car` / `Truck` / `All`) and Parking Status (`Parked` / `Out` / `All`) filters via `.filter()` (Progress 6)
- [x] **Search Results Table & Summary** — Aligned 6-column console table (`ID`, `License Plate`, `Vehicle Type`, `Hours`, `Status`, `Total Fee`), empty/no-match state handling, match count, and subtotal fee footer (Progress 6)

### Progress 7 Completed Checklist
- [x] **Chapter II Flowchart & Code Audit** — Verified `Figure 2.1` (ISO 5807 symbols, binary decisions, and loop flow) and `Section 2.2` against `runMainMenu()` in `src/index.ts` (Progress 7)
- [x] **Final Documentation & Release** — Finalized Chapters I–III, verified `README.md` setup instructions, and prepared release to `main` (Progress 7)

## Vehicle Check-In (Option 1)

The following validations run before a record is saved:

- Parking capacity is limited to 50 slots.
- The license plate cannot be empty, must be at least 3 characters long, and cannot match a vehicle that is still parked.
- The vehicle type must be `Motorcycle`, `Car`, or `Truck` (case-insensitive).
- The duration (hours) must be a number greater than 0.

After a successful check-in, a receipt is printed and the slot status on the main menu is updated.

## Vehicle Check-Out (Option 2)

- Looks up a currently parked vehicle (`isParked === true`) by License Plate or Record ID using `find()`.
- Allows updating the final duration in hours (recalculating the fee automatically) or pressing Enter to keep the initial estimate.
- Marks `isParked = false` to free the slot and prints a formatted check-out receipt.

## View Parked Vehicles List (Option 3)

- Filters `parkingRecords` for vehicles that are currently parked (`isParked === true`).
- Displays an aligned console table showing `ID`, `License Plate`, `Vehicle Type`, `Hours`, and `Estimated Fee` formatted in Rupiah, followed by the total active vehicle count.
- Displays an informational message when no vehicles are currently parked.

## Search Vehicle by License Plate (Option 4)

- Accepts a case-insensitive partial license plate keyword (pressing Enter matches all plates).
- Combines the keyword with two validated secondary filters: Vehicle Type (`Motorcycle`, `Car`, `Truck`, or `All`) and Parking Status (`Parked`, `Out`, or `All`).
- Displays matching records in an aligned console table with total match count and filtered subtotal fee, or prints an informational notice if no records match.

## Parking Summary & Revenue Report (Option 5)

- Aggregates all stored transactions to report slot occupancy (`occupied/50` and occupancy percentage), active vs. checked-out counts, and vehicle counts by category (`Motorcycle`, `Car`, `Truck`).
- Calculates average parking duration, average fee, and total revenue in Rupiah (safely defaulting averages to `0` when no records exist).

## Delete / Cancel Parking Record (Option 6)

- Displays all stored records using a standard indexed `for` loop so valid Record IDs are visible.
- Locates the target record via `findIndex()`, prints its full details, and requires explicit `Y/N` confirmation before removing it with `splice()`.

## Parking Rates

| Vehicle Type | Rate per Hour |
|---|---|
| Motorcycle | Rp 3.000 |
| Car | Rp 5.000 |
| Truck | Rp 10.000 |

- Parking for 5 hours or more: 10% long-stay discount.
- Parking for more than 12 hours: Rp 5.000 overnight surcharge.

## Installation and Running the Program

1. Make sure Node.js and Git are installed.
2. Clone the repository:
   `git clone https://github.com/Corced/parking-system.git`
3. Go to the project folder:
   `cd parking-system`
4. Install the dependencies:
   `npm install`
5. Run the application:
   `npx ts-node src/index.ts`

## Task Division and Team Contributions

| Name and Student ID | GitHub Account | Responsibilities |
|---|---|---|
| Athaar Putra Ruhenda (NIM: 263140707111014) | @Corced | Repository Setup, Data Structure, Main Menu, Create and Validation |
| Sterling Syahada (NIM: 263140701111017) | @ster-hooh | Read, Update, Flowchart (Chapter II), and README |
| Jihad Musaddad (NIM: 263140707111004) | @JIHAD-MUSADDAD | Delete, Search, Cost Operators, and Reports |

Repository: https://github.com/Corced/parking-system