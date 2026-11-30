import { BadRequestException, ForbiddenException, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@src/modules/common/prisma.service';
import { DecodeTokenType } from '@src/modules/auth/authentikasi/authentikasi.controller';
import { CreateClosingPeriodDto } from './dto/create-closing-period.dto';
import { UpdateClosingPeriodDto } from './dto/update-closing-period.dto';
import { GetClosingPeriodDto } from './dto/get-closing-period.dto';

const USER_SELECT = {
	User_ClosingPeriods_createdByToUser: { select: { id: true, name: true } },
	User_ClosingPeriods_updatedByToUser: { select: { id: true, name: true } },
};

@Injectable({ scope: Scope.REQUEST })
export class ClosingPeriodsService {
	constructor(private readonly prisma: PrismaService) {}

	// Hanya administrator (root) yang boleh mengatur periode tutup buku.
	private assertAdmin(decoded: DecodeTokenType) {
		if (decoded.isRoot !== 'Y') {
			throw new ForbiddenException('Hanya administrator yang boleh mengatur periode tutup buku');
		}
	}

	private toDate(value: string) {
		return new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
	}

	private assertRange(start: Date, end: Date) {
		if (end < start) {
			throw new BadRequestException('Tanggal akhir tidak boleh sebelum tanggal mulai');
		}
	}

	// Periode tidak boleh beririsan dengan periode lain.
	private async assertNoOverlap(start: Date, end: Date, excludeId?: string) {
		const overlap = await this.prisma.closingPeriods.findFirst({
			where: {
				...(excludeId ? { id: { not: excludeId } } : {}),
				startDate: { lte: end },
				endDate: { gte: start },
			},
			select: { periodName: true },
		});
		if (overlap) {
			throw new BadRequestException(`Tanggal periode bertabrakan dengan periode "${overlap.periodName}"`);
		}
	}

	async create(dto: CreateClosingPeriodDto, decoded: DecodeTokenType) {
		this.assertAdmin(decoded);
		const startDate = this.toDate(dto.startDate);
		const endDate = this.toDate(dto.endDate);
		this.assertRange(startDate, endDate);
		await this.assertNoOverlap(startDate, endDate);

		return this.prisma.closingPeriods.create({
			data: {
				periodName: dto.periodName.trim(),
				startDate,
				endDate,
				status: dto.status ?? 'open',
				createdBy: decoded.id,
				updatedAt: new Date(),
			},
			include: USER_SELECT,
		});
	}

	async findAll(query: GetClosingPeriodDto) {
		const { page = 1, limit = 10, periodName, status, year } = query;
		const where: Prisma.ClosingPeriodsWhereInput = {};

		if (periodName) where.periodName = { contains: periodName, mode: 'insensitive' };
		if (status) where.status = status;
		if (year) {
			where.startDate = { lte: new Date(`${year}-12-31T00:00:00.000Z`) };
			where.endDate = { gte: new Date(`${year}-01-01T00:00:00.000Z`) };
		}

		const take = +limit;
		const skip = (+page - 1) * take;

		const [data, total] = await this.prisma.$transaction([
			this.prisma.closingPeriods.findMany({
				where,
				skip,
				take,
				orderBy: { startDate: 'asc' },
				include: USER_SELECT,
			}),
			this.prisma.closingPeriods.count({ where }),
		]);

		return { data, total, page: +page, limit: take, totalPages: Math.ceil(total / take) };
	}

	async findOne(id: string) {
		const row = await this.prisma.closingPeriods.findUnique({ where: { id }, include: USER_SELECT });
		if (!row) throw new NotFoundException('Periode tidak ditemukan');
		return row;
	}

	async update(id: string, dto: UpdateClosingPeriodDto, decoded: DecodeTokenType) {
		this.assertAdmin(decoded);
		const current = await this.findOne(id);

		const changesData =
			dto.periodName !== undefined || dto.startDate !== undefined || dto.endDate !== undefined;
		const nextStatus = dto.status ?? current.status;

		// Periode yang sudah ditutup harus dibuka dulu sebelum nama / tanggalnya diubah.
		if (changesData && current.status === 'closed' && nextStatus === 'closed') {
			throw new BadRequestException('Periode yang sudah ditutup tidak bisa diubah. Buka kembali periode terlebih dahulu');
		}

		const startDate = dto.startDate ? this.toDate(dto.startDate) : current.startDate;
		const endDate = dto.endDate ? this.toDate(dto.endDate) : current.endDate;
		if (dto.startDate || dto.endDate) {
			this.assertRange(startDate, endDate);
			await this.assertNoOverlap(startDate, endDate, id);
		}

		return this.prisma.closingPeriods.update({
			where: { id },
			data: {
				periodName: dto.periodName?.trim(),
				startDate: dto.startDate ? startDate : undefined,
				endDate: dto.endDate ? endDate : undefined,
				status: dto.status,
				updatedBy: decoded.id,
				updatedAt: new Date(),
			},
			include: USER_SELECT,
		});
	}
}
