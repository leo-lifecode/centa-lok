import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { ClosingPeriodStatus, Prisma } from '@prisma/client';

import { PrismaService } from '@src/modules/common/prisma.service';

import { CreateClosingPeriodDto } from './dto/create-closing-period.dto';
import { GetClosingPeriodDto } from './dto/get-closing-period.dto';
import { UpdateClosingPeriodDto } from './dto/update-closing-period.dto';

@Injectable()
export class ClosingPeriodsService {
	constructor(private readonly prisma: PrismaService) {}

	// ==========================================
	// CREATE CLOSING PERIOD
	// ==========================================
	async create(createClosingPeriodDto: CreateClosingPeriodDto, staffId: string) {
		const { periodName, startDate, endDate, status } = createClosingPeriodDto;

		// Validasi tanggal periode
		this.validatePeriodDate(startDate, endDate);

		const result = await this.prisma.closingPeriods.create({
			data: {
				periodName,
				startDate: new Date(startDate),
				endDate: new Date(endDate),
				status,
				updatedAt: new Date(),

				User_ClosingPeriods_createdByToUser: {
					connect: {
						id: staffId,
					},
				},
			},
		});

		return {
			message: 'Closing period berhasil dibuat',
			data: result,
		};
	}

	// ==========================================
	// GET ALL CLOSING PERIODS
	// HANYA DATA YANG BELUM DIHAPUS
	// ==========================================
	async findAll(query: GetClosingPeriodDto) {
		const page = Math.max(query.page ?? 1, 1);
		const limit = Math.min(Math.max(query.limit ?? 10, 1), 100);
		const skip = (page - 1) * limit;

		// Filter utama: hanya data aktif
		const whereCondition: Prisma.ClosingPeriodsWhereInput = {
			deletedAt: null,
		};

		// Filter berdasarkan nama periode
		if (query.periodName) {
			whereCondition.periodName = {
				contains: query.periodName,
				mode: 'insensitive',
			};
		}

		// Filter berdasarkan status
		if (query.status) {
			whereCondition.status = query.status;
		}

		// Filter berdasarkan tanggal mulai
		if (query.startDate) {
			whereCondition.startDate = {
				gte: new Date(query.startDate),
			};
		}

		// Filter berdasarkan tanggal akhir
		if (query.endDate) {
			whereCondition.endDate = {
				lte: new Date(query.endDate),
			};
		}

		// Sorting data
		const orderBy = {
			[query.sortBy ?? 'createdAt']: query.sortOrder ?? 'desc',
		} as Prisma.ClosingPeriodsOrderByWithRelationInput;

		// Mengambil data dan total data dengan filter yang sama
		const [data, totalData] = await Promise.all([
			this.prisma.closingPeriods.findMany({
				where: whereCondition,
				skip,
				take: limit,
				orderBy,
			}),

			this.prisma.closingPeriods.count({
				where: whereCondition,
			}),
		]);

		return {
			message: 'Berhasil mengambil data closing periods',
			data,
			totalData,
			page,
			limit,
			totalPage: Math.ceil(totalData / limit),
		};
	}

	// ==========================================
	// GET CLOSING PERIOD BY ID
	// HANYA DATA YANG BELUM DIHAPUS
	// ==========================================
	async findOne(id: string) {
		const result = await this.prisma.closingPeriods.findFirst({
			where: {
				id,
				deletedAt: null,
			},
			include: {
				User_ClosingPeriods_createdByToUser: {
					select: {
						id: true,
						name: true,
					},
				},
				User_ClosingPeriods_updatedByToUser: {
					select: {
						id: true,
						name: true,
					},
				},
			},
		});

		if (!result) {
			throw new NotFoundException('Closing period tidak ditemukan');
		}

		return {
			message: 'Berhasil mengambil detail closing period',
			data: result,
		};
	}

	// ==========================================
	// UPDATE CLOSING PERIOD
	// HANYA DATA YANG BELUM DIHAPUS
	// ==========================================
	async update(id: string, updateClosingPeriodDto: UpdateClosingPeriodDto, staffId: string) {
		// Pastikan periode tersedia dan belum dihapus
		const existingData = await this.prisma.closingPeriods.findFirst({
			where: {
				id,
				deletedAt: null,
			},
		});

		if (!existingData) {
			throw new NotFoundException('Closing period tidak ditemukan');
		}

		const { periodName, startDate, endDate, status } = updateClosingPeriodDto;

		// Gunakan tanggal lama jika tidak ada perubahan
		const finalStartDate = startDate ? new Date(startDate) : existingData.startDate;

		const finalEndDate = endDate ? new Date(endDate) : existingData.endDate;

		// Validasi tanggal periode
		this.validatePeriodDate(finalStartDate, finalEndDate);

		const result = await this.prisma.closingPeriods.update({
			where: {
				id,
			},
			data: {
				periodName,
				startDate: startDate ? new Date(startDate) : undefined,
				endDate: endDate ? new Date(endDate) : undefined,
				status,
				updatedAt: new Date(),

				User_ClosingPeriods_updatedByToUser: {
					connect: {
						id: staffId,
					},
				},
			},
		});

		return {
			message: 'Closing period berhasil diperbarui',
			data: result,
		};
	}

	// ==========================================
	// UPDATE CLOSING PERIOD STATUS
	// HANYA DATA YANG BELUM DIHAPUS
	// ==========================================
	async updateStatus(id: string, status: string, staffId: string) {
		// Validasi status
		if (!Object.values(ClosingPeriodStatus).includes(status as ClosingPeriodStatus)) {
			throw new BadRequestException('Status harus berupa open atau closed');
		}

		// Pastikan periode tersedia dan belum dihapus
		const existingData = await this.prisma.closingPeriods.findFirst({
			where: {
				id,
				deletedAt: null,
			},
		});

		if (!existingData) {
			throw new NotFoundException('Closing period tidak ditemukan');
		}

		const result = await this.prisma.closingPeriods.update({
			where: {
				id,
			},
			data: {
				status: status as ClosingPeriodStatus,
				updatedAt: new Date(),

				User_ClosingPeriods_updatedByToUser: {
					connect: {
						id: staffId,
					},
				},
			},
		});

		return {
			message: `Closing period berhasil diubah menjadi ${status}`,
			data: result,
		};
	}

	// ==========================================
	// DELETE CLOSING PERIOD
	// SOFT DELETE
	// ==========================================
	async remove(id: string) {
		// Pastikan periode tersedia dan belum dihapus
		const existingData = await this.prisma.closingPeriods.findFirst({
			where: {
				id,
				deletedAt: null,
			},
		});

		if (!existingData) {
			throw new NotFoundException('Closing period tidak ditemukan');
		}

		// Soft delete: isi deletedAt, bukan menghapus record
		await this.prisma.closingPeriods.update({
			where: {
				id,
			},
			data: {
				deletedAt: new Date(),
				updatedAt: new Date(),
			},
		});

		return {
			message: 'Closing period berhasil dihapus',
		};
	}

	// ==========================================
	// VALIDASI TANGGAL PERIODE
	// ==========================================
	private validatePeriodDate(startDate: string | Date, endDate: string | Date) {
		const start = new Date(startDate);
		const end = new Date(endDate);

		if (isNaN(start.getTime()) || isNaN(end.getTime())) {
			throw new BadRequestException('Format tanggal periode tidak valid');
		}

		if (start > end) {
			throw new BadRequestException('Tanggal mulai tidak boleh lebih besar dari tanggal akhir');
		}
	}
}
