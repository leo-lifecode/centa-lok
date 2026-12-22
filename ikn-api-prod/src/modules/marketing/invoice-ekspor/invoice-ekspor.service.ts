import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { nowWIBString } from '@src/shared/utils/glolabalFunc';
import { randomUUID } from 'crypto';
import { CreateInvoiceEksporDto } from './dto/create-invoice-ekspor.dto';
// import { UpdateInvoiceEksporDto } from './dto/update-invoice-ekspor.dto';
import { HelperGlobal } from '@src/common/utils/helper/helper';
import { DecodeTokenType } from '@src/modules/auth/authentikasi/authentikasi.controller';
import { PrismaService } from '@src/modules/common/prisma.service';
import dayjs from 'dayjs';
import { GetInvoiceEksporDto } from './dto/get-invoice-ekspor.dto';
import { UpdateInvoiceEksporDto } from './dto/update-invoice-ekspor.dto';

@Injectable()
export class InvoiceEksporService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly helperGlobal: HelperGlobal,
	) {}
	async create(createInvoiceEksporDto: CreateInvoiceEksporDto, dataUser: DecodeTokenType) {
		const {
			invoiceNumber,
			proformaNumber,
			date,
			purchaseOrder,
			customerId,
			additionalCharges,
			totalCIF,
			currency,
			incoterms,
			description,
			typePayment,
			downPayment,
			fileUrl,
			spbId,
		} = createInvoiceEksporDto;

		// Create InvoiceEkspor along with related entities
		return await this.prisma.$transaction(async (tx) => {
			const costSummaryData = additionalCharges?.map((item) => ({
				amount: item.amount,
				description: item.description,
				type: item.type,
			}));

			const existing = await tx.invoiceEkspor.findUnique({
				where: { spbId },
				select: { id: true, deletedAt: true },
			});
			if (existing && !existing.deletedAt) {
				throw new BadRequestException('SPB ini sudah memiliki Invoice RN Ekspor');
			}

			if (existing) {
				// Invoice lama sudah di-soft delete. InvoiceEkspor.spbId bersifat unik, jadi barisnya dipakai ulang.
				await tx.costSummary.deleteMany({ where: { invoiceId: existing.id } });
				await tx.invoiceEkspor.update({
					where: { id: existing.id },
					data: {
						invoiceNumber,
						proformaNumber,
						date: dayjs(date) as any,
						purchaseOrder,
						totalCIF,
						currency,
						incoterms: incoterms,
						description,
						typePayment,
						downPayment,
						fileUrl,
						deletedAt: null,
						status: 'HUTANG',
						paymentDate: null,
						donePayment: 0,
						MasterUnit: { connect: { id: dataUser.unitId } },
						staff: { connect: { id: dataUser.id } },
						customer: { connect: { id: customerId } },
						costSummary: { create: costSummaryData },
					},
				});
			} else {
				await tx.invoiceEkspor.create({
					data: {
						invoiceNumber,
						proformaNumber,
						date: dayjs(date) as any,
						purchaseOrder,
						totalCIF,
						currency,
						incoterms: incoterms,
						description,
						typePayment,
						downPayment,
						MasterUnit: {
							connect: { id: dataUser.unitId },
						},
						spb: {
							connect: { id: spbId },
						},
						fileUrl,
						staff: {
							connect: { id: dataUser.id },
						},
						customer: {
							connect: { id: customerId },
						},
						costSummary: {
							create: costSummaryData,
						},
					},
				});
			}

			await tx.sPB.update({
				where: {
					id: spbId,
				},
				data: {
					selectionStatus: 'SELECTED',
				},
			});
		});
	}

	async findAll(query: GetInvoiceEksporDto) {
		const {
			page = 1,
			limit = 100,
			customerName,
			date,
			incoterms,
			invoiceNumber,
			paymentDate,
			status,
			sortBy,
			sortOrder,
			proformaNumber,
			purchaseOrder,
			totalCIF,
			typePayment,
			description,
		} = query;

		const orderBy = this.helperGlobal.buildOrderBy(sortBy, sortOrder); // sortField = "kategori.nama", sortOrder = "asc"

		const skip = (page - 1) * limit;
		const take = +limit;
		let whereCondition: any = { deletedAt: null };

		if (invoiceNumber) {
			whereCondition.invoiceNumber = {
				contains: invoiceNumber,
				mode: 'insensitive',
			};
		}

		if (proformaNumber) {
			whereCondition.proformaNumber = {
				contains: proformaNumber,
				mode: 'insensitive',
			};
		}

		if (purchaseOrder) {
			whereCondition.purchaseOrder = {
				contains: purchaseOrder,
				mode: 'insensitive',
			};
		}

		if (status) {
			whereCondition.status = status;
		}

		if (typePayment) {
			whereCondition.typePayment = typePayment;
		}

		if (totalCIF) {
			whereCondition.totalCIF = +totalCIF;
		}

		if (date) {
			const start = dayjs(date).startOf('day').toDate();
			const end = dayjs(date).endOf('day').toDate();

			whereCondition.date = {
				gte: start,
				lte: end,
			};
		}

		if (paymentDate) {
			whereCondition.paymentDate = paymentDate;
		}

		if (incoterms) {
			whereCondition.incoterms = incoterms;
		}
		if (customerName) {
			whereCondition = {
				...whereCondition,
				customer: {
					name: {
						contains: customerName,
						mode: 'insensitive',
					},
				},
			};
		}

		if (description) {
			whereCondition.description = {
				contains: description,
				mode: 'insensitive',
			};
		}

		const [data, totalData] = await this.prisma.$transaction([
			this.prisma.invoiceEkspor.findMany({
				skip,
				take,
				where: whereCondition,
				include: {
					customer: true,
				},
				orderBy: orderBy ?? { invoiceNumber: 'asc' }, // fallback default
			}),
			this.prisma.invoiceEkspor.count({ where: whereCondition }),
		]);

		return {
			data,
			totalData,
			page: +page,
			limit: +limit,
			totalPages: Math.ceil(totalData / +limit),
		};
	}

	findOne(id: string) {
		return this.prisma.invoiceEkspor.findUnique({
			where: { id, deletedAt: null },
			include: {
				customer: true,
				costSummary: true,
			},
		});
	}

	async update(id: string, updateInvoiceEksporDto: UpdateInvoiceEksporDto, dataUser) {
		const {
			invoiceNumber,
			proformaNumber,
			date,
			purchaseOrder,
			customerId,
			additionalCharges,
			totalCIF,
			currency,
			incoterms,
			description,
			typePayment,
			downPayment,
			fileUrl,
		} = updateInvoiceEksporDto;

		return await this.prisma.$transaction(async (tx) => {
			// Hapus semua costSummary lama
			await tx.costSummary.deleteMany({
				where: { invoiceId: id },
			});

			// Update InvoiceEkspor + buat costSummary baru
			const updatedInvoice = await tx.invoiceEkspor.update({
				where: { id },
				data: {
					invoiceNumber,
					proformaNumber,
					date: dayjs(date) as any,
					purchaseOrder,
					totalCIF,
					currency,
					incoterms,
					description,
					typePayment,
					downPayment,
					fileUrl,
					MasterUnit: {
						connect: { id: dataUser.unitId },
					},
					staff: {
						connect: { id: dataUser.id },
					},
					customer: {
						connect: { id: customerId },
					},
					costSummary: {
						create: additionalCharges?.map((item) => ({
							amount: item.amount,
							description: item.description,
							type: item.type,
						})),
					},
				},
				include: {
					costSummary: true,
				},
			});

			return updatedInvoice;
		});
	}

	async remove(id: string) {
		const invoice = await this.prisma.invoiceEkspor.findUnique({
			where: { id },
			select: { id: true, deletedAt: true, purchaseOrder: true },
		});
		if (!invoice || invoice.deletedAt) {
			throw new NotFoundException('Invoice RN Ekspor tidak ditemukan');
		}

		// Peringatan (bukan penolakan) bila invoice sudah memiliki transaksi pembayaran aktif.
		const activePayments = await this.prisma.cashBankTransaction.count({
			where: { invoiceEksporId: id, deletedAt: null },
		});
		const warning =
			activePayments > 0
				? 'Invoice ini sudah dibayar di Uang Masuk Bank, tetap lanjutkan hapus.'
				: undefined;

		// Soft delete; nomor invoice diganti UUID karena kolomnya unik. spbId tetap (SPB hanya boleh dihapus setelah invoice ini dihapus).
		const deleted = await this.prisma.invoiceEkspor.update({
			where: { id },
			data: { deletedAt: nowWIBString(), invoiceNumber: randomUUID() },
		});

		// Pembayaran sudah ada: pemesanan APPROVED dikembalikan ke DELIVERY (ada pengiriman aktif) atau WAITING,
		// selama tidak ada pembayaran aktif lain untuk pesanan yang sama.
		if (warning && invoice.purchaseOrder) {
			const po = await this.prisma.purchaseOrder.findFirst({
				where: { orderNumber: invoice.purchaseOrder },
				select: { id: true, status: true },
			});
			if (po && po.status === 'APPROVED') {
				const otherPayments = await this.prisma.cashBankTransaction.count({
					where: {
						deletedAt: null,
						invoiceEkspor: { id: { not: id }, purchaseOrder: invoice.purchaseOrder },
					},
				});
				if (otherPayments === 0) {
					const activeDeliveries = await this.prisma.deliveryOrder.count({
						where: { purchaseOrderId: po.id, deletedAt: null },
					});
					await this.prisma.purchaseOrder.update({
						where: { id: po.id },
						data: activeDeliveries > 0 ? { status: 'DELIVERY' } : { status: 'WAITING', selectionStatus: 'NOT_SELECTED' },
					});
				}
			}
		}
		return { ...deleted, warning };
	}
}
