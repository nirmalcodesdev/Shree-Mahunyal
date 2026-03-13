// scripts/fixStudentIds.ts
import mongoose from 'mongoose';
import Result from '../models/Result.model';
import dns from "dns"
import * as dotenv from 'dotenv';
dotenv.config();
dns.setServers(["1.1.1.1", "8.8.8.8"])


async function migrate() {
    await mongoose.connect(process.env.MONGODB_URI!);

    const results = await Result.find({});
    let fixed = 0;

    for (const result of results) {
        const cleaned = result.studentId
            ?.toString()
            .trim()
            .replace(/^["']+|["']+$/g, ''); // strip all leading/trailing quotes

        if (cleaned !== result.studentId) {
            await Result.updateOne({ _id: result._id }, { $set: { studentId: cleaned } });
            console.log(`Fixed: [${result.studentId}] → [${cleaned}]`);
            fixed++;
        }
    }

    console.log(`Done. Fixed ${fixed} records.`);
    await mongoose.disconnect();
}

migrate().catch(console.error);