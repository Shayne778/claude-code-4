import { tagRepository } from '../repositories/tag.repository';
import { AppError } from '../utils/AppError';
import type { Tag, CreateTagDto } from '../types';

export const tagService = {
  listTags(): Tag[] {
    return tagRepository.findAll();
  },

  createTag(dto: CreateTagDto): Tag {
    if (tagRepository.existsByName(dto.name)) {
      throw AppError.conflict(`Tag "${dto.name}" already exists`);
    }
    return tagRepository.create(dto);
  },

  deleteTag(id: string): void {
    const deleted = tagRepository.delete(id);
    if (!deleted) throw AppError.notFound('Tag');
  },
};
