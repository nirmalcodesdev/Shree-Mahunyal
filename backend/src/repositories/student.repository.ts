import Student, { IStudent } from '../models/Student.model';
import { FilterQuery } from 'mongoose';

class StudentRepository {
  async findAll(
    filter: FilterQuery<IStudent> = {},
    skip: number = 0,
    limit: number = 20,
    sort: any = { createdAt: -1 }
  ) {
    const students = await Student.find(filter).skip(skip).limit(limit).sort(sort);
    const total = await Student.countDocuments(filter);
    return { students, total };
  }

  async findById(id: string) {
    return await Student.findById(id);
  }

  async findByStudentId(studentId: string) {
    return await Student.findOne({ studentId });
  }

  async create(data: Partial<IStudent>) {
    return await Student.create(data);
  }

  async update(id: string, data: Partial<IStudent>) {
    return await Student.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string) {
    return await Student.findByIdAndDelete(id);
  }

  async search(searchTerm: string, skip: number = 0, limit: number = 20) {
    const filter = {
      $or: [
        { name: { $regex: searchTerm, $options: 'i' } },
        { studentId: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } },
      ],
    };
    return await this.findAll(filter, skip, limit);
  }

  async findByClassAndSection(className: string, section: string) {
    return await Student.find({ class: className, section, status: 'active' }).sort({
      rollNumber: 1,
    });
  }
}

export default new StudentRepository();
