import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const presetTemplates = [
  {
    title: "Monsoon Delays on Route NH4",
    content: {
      driverName: "Rajesh Kumar",
      supervisorName: "Amit Sharma",
      tripDate: "2026-06-15",
      vehicleNumber: "MH-12-PQ-9876",
      route: "Mumbai Port to Pune Warehouse",
      deliveryStatus: "Partially Completed",
      tripIssues: "Heavy monsoon rains starting at Lonavala. Waterlogging on the highway lanes reduced speed to 20 km/h.",
      delays: "Lonavala Bypass (Monsoon congestion - 180 mins), Khalapur Toll Plaza (waterlogging - 40 mins)",
      deliveryNotes: "Cargo remains sealed. Delivered 70% of shipment; remaining rescheduled due to warehouse closure after midnight."
    }
  },
  {
    title: "Mechanical Breakdown - Tire Blowout",
    content: {
      driverName: "Sanjay Singh",
      supervisorName: "Karan Johar",
      tripDate: "2026-06-14",
      vehicleNumber: "DL-01-AB-1234",
      route: "Delhi Terminal 3 to Jaipur Industrial Area",
      deliveryStatus: "Completed",
      tripIssues: "Rear-left tire blowout near Kotputli. Had to wait for the mobile maintenance squad to arrive with a replacement tire.",
      delays: "Kotputli Highway (Waiting for service vehicle & tire replacement - 120 mins)",
      deliveryNotes: "Seals verified and found intact. Consignment delivered in good condition after tire replacement."
    }
  },
  {
    title: "Customs Hold at State Border",
    content: {
      driverName: "Gurcharan Singh",
      supervisorName: "Baldev Singh",
      tripDate: "2026-06-13",
      vehicleNumber: "HR-55-XY-5678",
      route: "Amritsar Hub to Delhi Border Checkpoint",
      deliveryStatus: "Pending",
      tripIssues: "Mismatch in the digital e-way bill description of cargo weight. Border customs officials held the vehicle for physical verification.",
      delays: "Shambhu Border Toll Checkpoint (Customs documents audit - 240 mins)",
      deliveryNotes: "Vehicle is currently parked at the customs yard. Supervisor is coordinating with compliance team to resolve the e-way bill discrepancies."
    }
  },
  {
    title: "Traffic Gridlock & Toll Plaza Accident",
    content: {
      driverName: "Vijay Prasad",
      supervisorName: "Ramesh Nair",
      tripDate: "2026-06-12",
      vehicleNumber: "KA-03-MM-7788",
      route: "Chennai Port to Bangalore Electronic City",
      deliveryStatus: "Completed",
      tripIssues: "Major multi-vehicle collision near Hosur Toll Plaza blocked three lanes, causing a 5-kilometer gridlock.",
      delays: "Hosur Toll Plaza (Traffic accident clearing - 90 mins), Electronic City flyover entrance (heavy rush hour traffic - 30 mins)",
      deliveryNotes: "Client was notified in advance of the delay. Delivery completed within the extended SLA window."
    }
  },
  {
    title: "Smooth Run - Minor Warehouse Delay",
    content: {
      driverName: "Arjun Rao",
      supervisorName: "Ramesh Nair",
      tripDate: "2026-06-11",
      vehicleNumber: "KA-51-ZZ-9900",
      route: "Bangalore Hub to Chennai Port",
      deliveryStatus: "Completed",
      tripIssues: "No major en-route issues. Minor waiting time at Chennai warehouse dock due to a queue of outgoing container vehicles.",
      delays: "Chennai Warehouse Dock 4 (Unloading queue - 25 mins)",
      deliveryNotes: "Empty container successfully returned to port authority. Pre-trip and post-trip vehicle checklist fully filled and signed."
    }
  }
];

async function main() {
  console.log('Database Seeding: Initializing preset scenarios...');
  
  // Clean templates table
  await prisma.template.deleteMany();
  
  // Insert presets
  for (const template of presetTemplates) {
    const created = await prisma.template.create({
      data: {
        title: template.title,
        content: template.content
      }
    });
    console.log(`Created template preset: "${created.title}"`);
  }
  
  console.log('Database Seeding: Templates seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Database Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
