import Notice, { INotice } from '../models/Notice.model';
import { FilterQuery } from 'mongoose';

class NoticeRepository {
  async findAll(
    filter: FilterQuery<INotice> = {},
    skip: number = 0,
    limit: number = 20,
    sort: any = { createdAt: -1 }
  ) {
    const notices = await Notice.find(filter).skip(skip).limit(limit).sort(sort);
    const total = await Notice.countDocuments(filter);
    return { notices, total };
  }

  async findById(id: string) {
    return await Notice.findById(id);
  }

  async create(data: Partial<INotice>) {
    return await Notice.create(data);
  }

  async update(id: string, data: Partial<INotice>) {
    return await Notice.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string) {
    return await Notice.findByIdAndDelete(id);
  }

  async incrementViewCount(id: string) {
    return await Notice.findByIdAndUpdate(id, { $inc: { viewCount: 1 } }, { new: true });
  }
}

export default new NoticeRepository();
