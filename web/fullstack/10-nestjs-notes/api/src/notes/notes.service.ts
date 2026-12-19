import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Note } from "./note.entity";
import { CreateNoteDto, UpdateNoteDto } from "./dto/note.dto";
import { NotesGateway } from "./notes.gateway";

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note) private readonly repo: Repository<Note>,
    private readonly gateway: NotesGateway,
  ) {}

  async findAll(userId: number) {
    return this.repo.find({ where: { ownerId: userId }, order: { updatedAt: "DESC" } });
  }

  async create(userId: number, dto: CreateNoteDto) {
    const note = this.repo.create({ ...dto, body: dto.body ?? "", ownerId: userId });
    const saved = await this.repo.save(note);
    const full = await this.findOneOwned(userId, saved.id);
    this.gateway.emitChange("created", full);
    return full;
  }

  async findOneOwned(userId: number, id: number) {
    const note = await this.repo.findOne({ where: { id } });
    if (!note) throw new NotFoundException("Note not found");
    if (note.ownerId !== userId) throw new ForbiddenException("Not your note");
    return note;
  }

  async update(userId: number, id: number, dto: UpdateNoteDto) {
    const note = await this.findOneOwned(userId, id);
    Object.assign(note, dto);
    const saved = await this.repo.save(note);
    this.gateway.emitChange("updated", saved);
    return saved;
  }

  async remove(userId: number, id: number) {
    const note = await this.findOneOwned(userId, id);
    await this.repo.remove(note);
    this.gateway.emitChange("deleted", { id });
    return { deleted: true };
  }
}
