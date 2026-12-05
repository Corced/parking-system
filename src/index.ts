/// <reference types="node" />
import * as readline from "readline";

// ============================================================================
// 1. DATA TYPES & VARIABLES (Chapter III - Table 3.1 Row 3)
// ============================================================================

export type VehicleType = "Motorcycle" | "Car" | "Truck";

export interface ParkingRecord {
  id: number;
  plateNumber: string;
  vehicleType: VehicleType;
  hours: number;
  totalFee: number;
  isParked: boolean;
}

const PARKING_CAPACITY: number = 50;
const HOURLY_RATES: Record<VehicleType, number> = {
  Motorcycle: 3000,
  Car: 5000,
  Truck: 10000,
};

let parkingRecords: ParkingRecord[] = [];
let nextRecordId: number = 1;
let isRunning: boolean = true;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function promptInput(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

// ============================================================================
// 2. HELPER FUNCTIONS (Validation, Cost Calculation & Formatting)
// ============================================================================

function parseVehicleType(input: string): VehicleType | null {
  const normalized: string = input.toLowerCase();
  if (normalized === "motorcycle") return "Motorcycle";
  if (normalized === "car") return "Car";
  if (normalized === "truck") return "Truck";
  return null;
}

// Cost & formatting helpers (Jihad Musaddad - feat/cost-operators)
function calculateParkingFee(vehicleType: VehicleType, hours: number): number {
  let totalFee: number = HOURLY_RATES[vehicleType] * hours;
  // Long-stay discount: 10% off for parking 5 hours or more
  if (hours >= 5) {
    totalFee -= totalFee * 0.1;
  }

  // Overnight surcharge: +Rp 5.000 for parking more than 12 hours
  if (hours > 12) {
    totalFee += 5000;
  }

  return totalFee;
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

// ============================================================================
// 3. MENU DISPLAY & CRUD FEATURE FUNCTIONS
// ============================================================================

function displayMainMenu(): void {
  const occupiedSlots: number = parkingRecords.filter((r) => r.isParked).length;
  const availableSlots: number = PARKING_CAPACITY - occupiedSlots;

  console.log("\n==========================================");
  console.log("    PARKING MANAGEMENT SYSTEM - GROUP 7   ");
  console.log("==========================================");
  console.log(`Slot Status: ${occupiedSlots}/${PARKING_CAPACITY} Occupied | ${availableSlots} Available`);
  console.log("------------------------------------------");
  console.log("[1] Vehicle Check-In (Parking Entry)");
  console.log("[2] Vehicle Check-Out (Parking Exit)");
  console.log("[3] View Parked Vehicles List");
  console.log("[4] Search Vehicle by License Plate");
  console.log("[5] Parking Summary & Revenue Report");
  console.log("[6] Delete / Cancel Parking Record");
  console.log("[0] Exit Application");
  console.log("==========================================");
}

// Option [1] — Create Feature (Progress 3)
async function handleVehicleCheckIn(): Promise<void> {
  console.log("\n--- [1] VEHICLE CHECK-IN ---");

  // 1. Capacity Check
  const occupiedSlots: number = parkingRecords.filter((r) => r.isParked).length;
  if (occupiedSlots >= PARKING_CAPACITY) {
    console.log(`[ERROR] Parking lot is full (${occupiedSlots}/${PARKING_CAPACITY}). Cannot check in new vehicles.`);
    return;
  }

  // 2. Validate License Plate (3-level nested if: non-empty -> not duplicate -> min length)
  let plateNumber: string = "";
  while (true) {
    const rawPlate: string = await promptInput("Enter License Plate (e.g., N 1234 AB): ");
    if (rawPlate !== "") {
      const formattedPlate: string = rawPlate.toUpperCase();
      const alreadyParked: boolean = parkingRecords.some(
        (r) => r.isParked && r.plateNumber === formattedPlate
      );

      if (!alreadyParked) {
        if (formattedPlate.length >= 3) {
          plateNumber = formattedPlate;
          break;
        } else {
          console.log("[ERROR] License plate must be at least 3 characters.");
        }
      } else {
        console.log(`[ERROR] Vehicle "${formattedPlate}" is currently parked. Duplicate active check-in is not allowed.`);
      }
    } else {
      console.log("[ERROR] License plate cannot be empty.");
    }
  }

  // 3. Validate Vehicle Type
  let vehicleType: VehicleType;
  while (true) {
    const rawType: string = await promptInput("Enter Vehicle Type (Motorcycle / Car / Truck): ");
    const parsedType: VehicleType | null = parseVehicleType(rawType);

    if (parsedType !== null) {
      vehicleType = parsedType;
      break;
    }
    console.log(`[ERROR] Invalid vehicle type "${rawType}". Choose Motorcycle, Car, or Truck.`);
  }

  // 4. Validate Parking Duration (Hours)
  let hours: number = 0;
  while (true) {
    const rawHours: string = await promptInput("Enter Estimated Parking Duration (hours): ");
    const parsedHours: number = Number(rawHours);

    if (rawHours === "" || Number.isNaN(parsedHours) || parsedHours <= 0) {
      console.log(`[ERROR] Invalid duration "${rawHours}". Please enter a positive number greater than 0.`);
      continue;
    }

    hours = parsedHours;
    break;
  }

  // 5. Calculate Fee & Add Record
  const totalFee: number = calculateParkingFee(vehicleType, hours);
  const newRecord: ParkingRecord = {
    id: nextRecordId++,
    plateNumber,
    vehicleType,
    hours,
    totalFee,
    isParked: true,
  };

  parkingRecords.push(newRecord);

  // 6. Print Check-In Receipt
  console.log("\n[SUCCESS] Vehicle checked in successfully!");
  console.log("------------------------------------------");
  console.log(`Record ID    : ${newRecord.id}`);
  console.log(`License Plate: ${newRecord.plateNumber}`);
  console.log(`Vehicle Type : ${newRecord.vehicleType}`);
  console.log(`Duration     : ${newRecord.hours} hour(s)`);
  console.log(`Estimated Fee: ${formatRupiah(newRecord.totalFee)}`);
  console.log("------------------------------------------");
}

// Option [2] — Update Feature (Progress 5)
async function handleVehicleCheckOut(): Promise<void> {
  console.log("\n--- [2] VEHICLE CHECK-OUT ---");

  // 1. Make sure at least one vehicle is still parked
  if (!parkingRecords.some((r) => r.isParked)) {
    console.log("[INFO] No active parked vehicles to check out.");
    return;
  }

  // 2. Ask for a Record ID or License Plate
  const query: string = await promptInput("Enter Record ID or License Plate: ");
  if (query === "") {
    console.log("[ERROR] Record ID or license plate cannot be empty.");
    return;
  }

// 3. Find the matching ACTIVE record using find()
  // Check plate first, then fall back to exact Record ID match as text
  const queryPlate: string = query.toUpperCase();

  const record: ParkingRecord | undefined =
    parkingRecords.find((r) => r.isParked && r.plateNumber === queryPlate) ??
    parkingRecords.find((r) => r.isParked && String(r.id) === query);

  if (record === undefined) {
    console.log(`[ERROR] No active vehicle found for "${query}". It may not exist or has already been checked out.`);
    return;
  }

  console.log(`\nVehicle found: ${record.plateNumber} (${record.vehicleType}), estimated ${record.hours} hour(s).`);

  // 4. Optionally update the final duration (Enter = keep the estimate)
  while (true) {
    const rawHours: string = await promptInput(`Enter final duration in hours (press Enter to keep ${record.hours}): `);

    if (rawHours === "") {
      break;
    }

    const parsedHours: number = Number(rawHours);
    if (!Number.isFinite(parsedHours) || parsedHours <= 0) {
      console.log(`[ERROR] Invalid duration "${rawHours}". Enter a number greater than 0, or press Enter to keep ${record.hours}.`);
      continue;
    }

    record.hours = parsedHours;
    record.totalFee = calculateParkingFee(record.vehicleType, parsedHours);
    break;
  }

  // 5. Free the slot and print the check-out receipt
  record.isParked = false;

  console.log("\n[SUCCESS] Vehicle checked out successfully!");
  console.log("------------------------------------------");
  console.log(`Record ID    : ${record.id}`);
  console.log(`License Plate: ${record.plateNumber}`);
  console.log(`Vehicle Type : ${record.vehicleType}`);
  console.log(`Final Hours  : ${record.hours} hour(s)`);
  console.log(`Final Fee    : ${formatRupiah(record.totalFee)}`);
  console.log("------------------------------------------");
}

// Option [3] — Read Feature (Progress 4)
function handleViewActiveVehicles(): void {
  console.log("\n--- [3] PARKED VEHICLES LIST ---");

  // 1. Keep only vehicles that are still parked
  const activeVehicles: ParkingRecord[] = parkingRecords.filter((r) => r.isParked);

  // 2. Empty state
  if (activeVehicles.length === 0) {
    console.log("[INFO] No vehicles are currently parked.");
    return;
  }

  // 3. Table header
  const separator: string = "-".repeat(66);
  console.log(separator);
  console.log(
    "ID".padEnd(6) +
      "License Plate".padEnd(18) +
      "Vehicle Type".padEnd(15) +
      "Hours".padEnd(8) +
      "Estimated Fee".padStart(19)
  );
  console.log(separator);

  // 4. One row per active vehicle
  for (const record of activeVehicles) {
    console.log(
      String(record.id).padEnd(6) +
        record.plateNumber.padEnd(18) +
        record.vehicleType.padEnd(15) +
        String(record.hours).padEnd(8) +
        formatRupiah(record.totalFee).padStart(19)
    );
  }

  // 5. Footer
  console.log(separator);
  console.log(`Total parked vehicles: ${activeVehicles.length}`);
}

// Option [4] — Search Feature: Keyword + Secondary Filter (Progress 6)
async function handleSearchPlate(): Promise<void> {
  console.log("\n--- [4] SEARCH VEHICLE BY LICENSE PLATE ---");

  if (parkingRecords.length === 0) {
    console.log("[INFO] No parking records available to search.");
    return;
  }

  // 1. Primary Keyword Input (License Plate, case-insensitive)
  const rawKeyword: string = await promptInput(
    "Enter License Plate keyword (or press Enter for all): "
  );
  const keyword: string = rawKeyword.toUpperCase();

  // 2. Secondary Filter A: Vehicle Type
  let typeFilter: VehicleType | "ALL" = "ALL";
  while (true) {
    const rawTypeFilter: string = await promptInput(
      "Filter by Vehicle Type (Motorcycle / Car / Truck / All): "
    );
    if (rawTypeFilter === "" || rawTypeFilter.toLowerCase() === "all") {
      typeFilter = "ALL";
      break;
    }
    const parsed: VehicleType | null = parseVehicleType(rawTypeFilter);
    if (parsed !== null) {
      typeFilter = parsed;
      break;
    }
    console.log(`[ERROR] Invalid filter "${rawTypeFilter}". Enter Motorcycle, Car, Truck, or All.`);
  }

  // 3. Secondary Filter B: Parking Status
  let statusFilter: "PARKED" | "OUT" | "ALL" = "ALL";
  while (true) {
    const rawStatus: string = await promptInput(
      "Filter by Status (Parked / Out / All): "
    );
    const normStatus: string = rawStatus.toLowerCase();
    if (normStatus === "" || normStatus === "all") {
      statusFilter = "ALL";
      break;
    }
    if (normStatus === "parked") {
      statusFilter = "PARKED";
      break;
    }
    if (normStatus === "out" || normStatus === "checked out") {
      statusFilter = "OUT";
      break;
    }
    console.log(`[ERROR] Invalid status "${rawStatus}". Enter Parked, Out, or All.`);
  }

  // 4. Filter records using compound logical conditions (&&)
  const matchedRecords: ParkingRecord[] = parkingRecords.filter((r) => {
    const matchesPlate: boolean = keyword === "" || r.plateNumber.includes(keyword);
    const matchesType: boolean = typeFilter === "ALL" || r.vehicleType === typeFilter;
    const matchesStatus: boolean =
      statusFilter === "ALL" ||
      (statusFilter === "PARKED" && r.isParked) ||
      (statusFilter === "OUT" && !r.isParked);

    return matchesPlate && matchesType && matchesStatus;
  });

  // 5. Empty Search Result Handling
  if (matchedRecords.length === 0) {
    console.log("\n[INFO] No vehicles matched your search keyword and filter criteria.");
    return;
  }

// 6. Display Aligned Search Results Table & Summary Footer
  const separator: string = "-".repeat(78);
  let matchedSubtotal: number = 0;

  console.log(`\n${separator}`);
  console.log(
    "ID".padEnd(6) +
      "License Plate".padEnd(18) +
      "Vehicle Type".padEnd(15) +
      "Hours".padEnd(8) +
      "Status".padEnd(13) +
      "Total Fee".padStart(18)
  );
  console.log(separator);

  for (const record of matchedRecords) {
    const statusText: string = record.isParked ? "Parked" : "Checked Out";
    matchedSubtotal += record.totalFee;
    console.log(
      String(record.id).padEnd(6) +
        record.plateNumber.padEnd(18) +
        record.vehicleType.padEnd(15) +
        String(record.hours).padEnd(8) +
        statusText.padEnd(13) +
        formatRupiah(record.totalFee).padStart(18)
    );
  }

  console.log(separator);
  console.log(
    `Matching Records Found: ${matchedRecords.length} | Subtotal Fee: ${formatRupiah(matchedSubtotal)}`
  );
}

// Option [5] — Parking Summary & Revenue Report (Progress 4)
function handleRevenueReport(): void {
  console.log("\n--- [5] PARKING SUMMARY & REVENUE REPORT ---");

  let activeCount: number = 0;
  let checkedOutCount: number = 0;
  let motorcycleCount: number = 0;
  let carCount: number = 0;
  let truckCount: number = 0;
  let totalHours: number = 0;
  let totalRevenue: number = 0;

  // 1. Loop through all records using for...of to tally statistics
  for (const record of parkingRecords) {
    if (record.isParked) {
      activeCount++;
    } else {
      checkedOutCount++;
    }

    if (record.vehicleType === "Motorcycle") {
      motorcycleCount++;
    } else if (record.vehicleType === "Car") {
      carCount++;
    } else if (record.vehicleType === "Truck") {
      truckCount++;
    }

    totalHours += record.hours;
    totalRevenue += record.totalFee;
  }

  // 2. Safe calculations (guard against division by zero -> 0 instead of NaN)
  const totalRecords: number = parkingRecords.length;
  const availableSlots: number = PARKING_CAPACITY - activeCount;
  const occupancyRate: number = (activeCount / PARKING_CAPACITY) * 100;
  const averageDuration: number = totalRecords > 0 ? totalHours / totalRecords : 0;
  const averageFee: number = totalRecords > 0 ? Math.round(totalRevenue / totalRecords) : 0;

  // 3. Display clean formatted summary
  const separator: string = "------------------------------------------";
  console.log(separator);
  console.log("CAPACITY & OCCUPANCY");
  console.log(`Total Capacity     : ${PARKING_CAPACITY} slots`);
  console.log(`Currently Parked   : ${activeCount} vehicle(s)`);
  console.log(`Available Slots    : ${availableSlots} slot(s)`);
  console.log(`Occupancy Rate     : ${occupancyRate.toFixed(1)}%`);
  console.log(separator);
  console.log("TRANSACTION & VEHICLE BREAKDOWN");
  console.log(`Total Transactions : ${totalRecords} (${activeCount} Active, ${checkedOutCount} Checked-Out)`);
  console.log(`  - Motorcycle     : ${motorcycleCount}`);
  console.log(`  - Car            : ${carCount}`);
  console.log(`  - Truck          : ${truckCount}`);
  console.log(separator);
  console.log("DURATION & REVENUE SUMMARY");
  console.log(`Total Duration     : ${totalHours} hour(s)`);
  console.log(`Average Duration   : ${averageDuration.toFixed(1)} hour(s)`);
  console.log(`Average Fee        : ${formatRupiah(averageFee)}`);
  console.log(`Total Revenue      : ${formatRupiah(totalRevenue)}`);
  console.log(separator);

  if (totalRecords === 0) {
    console.log("[INFO] No parking transactions have been recorded yet.");
  }
}

// Option [6] — Delete Feature: Delete / Cancel Parking Record (Progress 5)
async function handleDeleteRecord(): Promise<void> {
  console.log("\n--- [6] DELETE / CANCEL PARKING RECORD ---");

  if (parkingRecords.length === 0) {
    console.log("[INFO] No parking records available to delete.");
    return;
  }

  console.log("Stored Parking Records:");
  console.log("-----------------------------------------------------------------------");
  for (let i = 0; i < parkingRecords.length; i++) {
    const rec: ParkingRecord = parkingRecords[i];
    const statusLabel: string = rec.isParked ? "Parked" : "Checked Out";
    console.log(
      `ID: ${String(rec.id).padEnd(4)}| Plate: ${rec.plateNumber.padEnd(13)}| ${rec.vehicleType.padEnd(10)}| ${statusLabel.padEnd(11)}| ${formatRupiah(rec.totalFee)}`
    );
  }
  console.log("-----------------------------------------------------------------------");

  const rawId: string = await promptInput("Enter Record ID to delete: ");
  const targetId: number = Number(rawId);

  if (rawId === "" || Number.isNaN(targetId) || targetId <= 0) {
    console.log(`[ERROR] Invalid Record ID "${rawId}". Please enter a valid positive number.`);
    return;
  }

  const targetIndex: number = parkingRecords.findIndex((r) => r.id === targetId);
  if (targetIndex === -1) {
    console.log(`[ERROR] Record with ID "${targetId}" was not found.`);
    return;
  }

  const targetRecord: ParkingRecord = parkingRecords[targetIndex];
  console.log("\nSelected Record Details:");
  console.log(`  Record ID    : ${targetRecord.id}`);
  console.log(`  License Plate: ${targetRecord.plateNumber}`);
  console.log(`  Vehicle Type : ${targetRecord.vehicleType}`);
  console.log(`  Status       : ${targetRecord.isParked ? "Parked" : "Checked Out"}`);
  console.log(`  Total Fee    : ${formatRupiah(targetRecord.totalFee)}`);

  const confirm: string = await promptInput("\nAre you sure you want to delete this record? (Y/N): ");
  if (confirm.toUpperCase() === "Y") {
    const [deletedRecord] = parkingRecords.splice(targetIndex, 1);
    console.log(
      `\n[SUCCESS] Record ID ${deletedRecord.id} (${deletedRecord.plateNumber}) has been deleted.`
    );
  } else {
    console.log("\n[INFO] Deletion cancelled. Record was not removed.");
  }
}

// ============================================================================
// 4. MAIN MENU LOOP & BRANCHING (Chapter III - Table 3.1 Rows 1 & 2)
// ============================================================================

async function runMainMenu(): Promise<void> {
  while (isRunning) {
    displayMainMenu();

    const rawChoice: string = await promptInput("Select menu (0-6): ");
    const menuChoice: number = Number(rawChoice);

    if (rawChoice === "" || Number.isNaN(menuChoice)) {
      console.log(`\n[ERROR] Invalid input "${rawChoice}". Please enter a number between 0 and 6.`);
      continue;
    }

    switch (menuChoice) {
      case 1:
        await handleVehicleCheckIn();
        break;
      case 2:
        await handleVehicleCheckOut();
        break;
      case 3:
        handleViewActiveVehicles();
        break;
      case 4:
        await handleSearchPlate();
        break;
      case 5:
        handleRevenueReport();
        break;
      case 6:
        await handleDeleteRecord();
        break;
      case 0:
        console.log("\n[EXIT] Thank you for using the Parking Management System. Goodbye!");
        isRunning = false;
        break;
      default:
        console.log(`\n[ERROR] Option "${menuChoice}" is not available. Please choose a number from 0-6.`);
        break;
    }
  }

  rl.close();
}

runMainMenu();