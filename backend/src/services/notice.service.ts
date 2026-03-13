import noticeRepository from '../repositories/notice.repository';
import { NotFoundError } from '../types';
import { INotice } from '../models/Notice.model';

class NoticeService {
  async getAllNotices(filters: any, skip: number, limit: number) {
    const filter: any = {};

    if (filters.priority) filter.priority = filters.priority;
    if (filters.isPublished !== undefined) filter.isPublished = filters.isPublished === 'true';

    return await noticeRepository.findAll(filter, skip, limit);
  }

  async getNoticeById(id: string) {
    const notice = await noticeRepository.findById(id);
    if (!notice) {
      throw new NotFoundError('Notice not found');
    }
    return notice;
  }

  async createNotice(data: Partial<INotice>) {
    return await noticeRepository.create(data);
  }

  async updateNotice(id: string, data: Partial<INotice>) {
    const notice = await noticeRepository.update(id, data);
    if (!notice) {
      throw new NotFoundError('Notice not found');
    }
    return notice;
  }

  async deleteNotice(id: string) {
    const notice = await noticeRepository.delete(id);
    if (!notice) {
      throw new NotFoundError('Notice not found');
    }
    return notice;
  }

  async incrementViewCount(id: string) {
    return await noticeRepository.incrementViewCount(id);
  }
}

export default new NoticeService();
