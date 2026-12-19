import { Test } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import request from "supertest";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { APP_GUARD } from "@nestjs/core";
import { AuthController } from "../src/auth/auth.controller";
import { AuthService } from "../src/auth/auth.service";
import { JwtStrategy } from "../src/auth/jwt.strategy";
import { JwtAuthGuard } from "../src/common/guards/jwt-auth.guard";
import { HttpExceptionFilter } from "../src/common/filters/http-exception.filter";
import { TransformInterceptor } from "../src/common/interceptors/transform.interceptor";
import { NotesController } from "../src/notes/notes.controller";
import { NotesService } from "../src/notes/notes.service";
import { NotesGateway } from "../src/notes/notes.gateway";
import { Note } from "../src/notes/note.entity";
import { User } from "../src/users/user.entity";
import { UsersService } from "../src/users/users.service";
import { HealthController } from "../src/health/health.controller";

describe("API (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, load: [() => ({ JWT_SECRET: "test-secret" })] }),
        TypeOrmModule.forRoot({ type: "sqljs", autoSave: false, entities: [User, Note], synchronize: true }),
        TypeOrmModule.forFeature([User, Note]),
        PassportModule,
        JwtModule.register({ secret: "test-secret", signOptions: { expiresIn: "1h" } }),
      ],
      controllers: [AuthController, NotesController, HealthController],
      providers: [
        AuthService,
        JwtStrategy,
        UsersService,
        NotesService,
        { provide: NotesGateway, useValue: { emitChange: jest.fn() } },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api");
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/health is public", async () => {
    const res = await request(app.getHttpServer()).get("/api/health").expect(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data.status).toBe("ok");
  });

  it("registers, logs in, and CRUDs notes", async () => {
    const reg = await request(app.getHttpServer())
      .post("/api/auth/register")
      .send({ email: "a@test.com", name: "Alice", password: "secret1" })
      .expect(201);
    const token = reg.body.data.accessToken as string;
    expect(token).toBeTruthy();

    const login = await request(app.getHttpServer())
      .post("/api/auth/login")
      .send({ email: "a@test.com", password: "secret1" })
      .expect(201);
    expect(login.body.data.user.email).toBe("a@test.com");

    const created = await request(app.getHttpServer())
      .post("/api/notes")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "First", body: "hello" })
      .expect(201);
    const id = created.body.data.id;

    const list = await request(app.getHttpServer())
      .get("/api/notes")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(list.body.data).toHaveLength(1);

    const updated = await request(app.getHttpServer())
      .patch(`/api/notes/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ done: true })
      .expect(200);
    expect(updated.body.data.done).toBe(true);

    await request(app.getHttpServer())
      .delete(`/api/notes/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
  });

  it("rejects unauthenticated and invalid input", async () => {
    await request(app.getHttpServer()).get("/api/notes").expect(401);
    await request(app.getHttpServer())
      .post("/api/auth/register")
      .send({ email: "bad", name: "x", password: "1" })
      .expect(400);
  });
});
