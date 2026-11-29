# Classic Parking System

A TypeScript console application designed to help manage vehicle parking data in a structured way. The application provides Create, Read, Update, Delete, and Search features to make recording and managing vehicle information easier.

## Application Features

- **Create:** Adds new vehicle data (Menu [1] Vehicle Check-In).
- **Read:** Displays all vehicle data and the details of a record by ID (Menu [3] View Parked Vehicles List and Menu [5] Parking Summary & Revenue Report).
- **Update:** Updates vehicle information by ID (Menu [2] Vehicle Check-Out).
- **Delete:** Deletes vehicle data by ID with confirmation.
- **Search:** Searches vehicle data by keyword and additional filters (Menu [4] Search Vehicle by License Plate).

## Development Status

| Progress | Feature | Status |
|---|---|---|
| 1 | Repository setup, README, initial report | Done |
| 2 | `ParkingRecord` data structure, main menu (`while` + `switch`), flowchart | Done |
| 3 | [1] Vehicle Check-In, input validation, fee calculation | Done |
| 4-6 | Check-Out, parked vehicles list, search, revenue report | In progress |

Options [2] to [5] currently show a placeholder message and will be implemented in the next progresses.

## Vehicle Check-In (Option 1)

The following validations run before a record is saved:

- Parking capacity is limited to 50 slots.
- The license plate cannot be empty, must be at least 3 characters long, and cannot match a vehicle that is still parked.
- The vehicle type must be `Motorcycle`, `Car`, or `Truck` (case-insensitive).
- The duration (hours) must be a number greater than 0.

After a successful check-in, a receipt is printed and the slot status on the main menu is updated.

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