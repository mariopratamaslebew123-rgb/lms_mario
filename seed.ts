import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User";
import Jurusan from "./models/Jurusan";

const MONGODB_URI = process.env.MONGODB_URI;

async function seedAdmin() {
  try {
    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI belum ditemukan di .env.local");
    }

    await mongoose.connect(MONGODB_URI);

    console.log("MongoDB berhasil terhubung");

    const email = "sekolah@123.com";
    const password = "pratama09";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("User admin sudah ada");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await User.create({
      name: "Admin Sekolah",
      email,
      password: hashedPassword,
      role: "ADMIN",
    });

    console.log("Admin berhasil dibuat!");
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);
  } catch (error) {
    console.error("Gagal membuat admin:", error);
  } finally {
    await mongoose.disconnect();
  }
}

async function seedGuru() {
  try {
    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI belum ditemukan di .env.local");
    }

    await mongoose.connect(MONGODB_URI);

    const email = "bros@123.com";
    const password = "bros jago";
    const hashedPassword = await bcrypt.hash(password, 10);

    const existingGuru = await User.findOne({
      email: { $in: ["parker@123.com", "bros@123.com"] },
    });

    const guru = existingGuru
      ? await User.findByIdAndUpdate(
          existingGuru._id,
          {
            name: existingGuru.name || "Parker",
            email,
            password: hashedPassword,
            role: "GURU",
          },
          { returnDocument: "after", runValidators: true }
        )
      : await User.create({
          name: "Parker",
          email,
          password: hashedPassword,
          role: "GURU",
        });

    console.log("Guru Bros berhasil dibuat/diperbarui!");
    console.log("Nama:", guru.name);
    console.log("Email:", guru.email);
    console.log("Role:", guru.role);
  } catch (error) {
    console.error("Gagal membuat guru Parker:", error);
  } finally {
    await mongoose.disconnect();
  }
}

async function seedJurusan() {
  try {
    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI belum ditemukan di .env.local");
    }

    await mongoose.connect(MONGODB_URI);

    const jurusanDefaults = [
      {
        namaJurusan: "Teknik Komputer dan Jaringan",
        kodeJurusan: "TKJ",
        deskripsi: "Program keahlian Teknik Komputer dan Jaringan.",
      },
      {
        namaJurusan: "Desain Komunikasi Visual",
        kodeJurusan: "DKV",
        deskripsi: "Program keahlian Desain Komunikasi Visual.",
      },
    ];

    for (const jurusan of jurusanDefaults) {
      await Jurusan.findOneAndUpdate(
        { kodeJurusan: jurusan.kodeJurusan },
        jurusan,
        { upsert: true, returnDocument: "after", runValidators: true }
      );
    }

    console.log("Jurusan TKJ dan DKV berhasil dibuat/diperbarui!");
  } catch (error) {
    console.error("Gagal membuat jurusan TKJ dan DKV:", error);
  } finally {
    await mongoose.disconnect();
  }
}

async function seedUsers() {
  await seedAdmin();
  await seedGuru();
  await seedJurusan();
}

seedUsers();