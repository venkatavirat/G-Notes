require("dotenv").config();

const bcrypt = require("bcryptjs");
const { randomBytes } = require("node:crypto");
const mongoose = require("mongoose");
const Note = require("./models/Note");
const User = require("./models/User");

const MONGO_URI = "mongodb://127.0.0.1:27017/gnotes";
const SAMPLE_PDF_URL = "https://res.cloudinary.com/demo/image/upload/sample.pdf";
const TEST_EMAIL = "testuser@example.com";

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`Connected to local MongoDB: ${MONGO_URI}`);

    const user = await User.findOneAndUpdate(
      { email: TEST_EMAIL },
      {
        $setOnInsert: {
          name: "Test User",
          email: TEST_EMAIL,
          password: await bcrypt.hash(randomBytes(32).toString("hex"), 10),
          role: "student"
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const seedNotes = [
      {
        title: "Introduction to Algorithms",
        subjectName: "Computer Science",
        subjectCode: "CS101",
        semester: 1,
        fileType: "pdf",
        fileUrl: SAMPLE_PDF_URL,
        fileName: "introduction-to-algorithms.pdf",
        uploadedBy: user._id
      },
      {
        title: "Database Systems Overview",
        subjectName: "Database Management",
        subjectCode: "CS204",
        semester: 4,
        fileType: "pdf",
        fileUrl: SAMPLE_PDF_URL,
        fileName: "database-systems-overview.pdf",
        uploadedBy: user._id
      },
      {
        title: "Software Engineering Notes",
        subjectName: "Software Engineering",
        subjectCode: "CS301",
        semester: 6,
        fileType: "pdf",
        fileUrl: SAMPLE_PDF_URL,
        fileName: "software-engineering-notes.pdf",
        uploadedBy: user._id
      }
    ];

    for (const note of seedNotes) {
      await Note.updateOne(
        { title: note.title, uploadedBy: user._id },
        { $setOnInsert: note },
        { upsert: true }
      );
    }

    console.log("Seeded sample notes without deleting existing users or notes.");
  } catch (error) {
    console.error("Local MongoDB seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
