import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { NotesService } from "./notes.service";
import { CreateNoteDto, UpdateNoteDto } from "./dto/note.dto";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { ParseIdPipe } from "../common/pipes/parse-id.pipe";

@Controller("notes")
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Get()
  list(@CurrentUser() user: { userId: number }) {
    return this.notes.findAll(user.userId);
  }

  @Post()
  create(@CurrentUser() user: { userId: number }, @Body() dto: CreateNoteDto) {
    return this.notes.create(user.userId, dto);
  }

  @Patch(":id")
  update(
    @CurrentUser() user: { userId: number },
    @Param("id", ParseIdPipe) id: number,
    @Body() dto: UpdateNoteDto,
  ) {
    return this.notes.update(user.userId, id, dto);
  }

  @Delete(":id")
  remove(@CurrentUser() user: { userId: number }, @Param("id", ParseIdPipe) id: number) {
    return this.notes.remove(user.userId, id);
  }
}
