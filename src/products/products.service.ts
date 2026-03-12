import { Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProductDto } from './dto/product.dto';

@Injectable()
export class ProductsService {

  private readonly logger = new Logger("ProductsService");
  
  constructor(private prisma: PrismaService) {}

  async findAll(page: number = 1, limit: number = 10, q?: string) {
    try {
      this.logger.log(`findAll llamado con page:${page}, limit:${limit}, q:${q}`);
      
      limit = Math.min(limit, 50);
      const skip = (page - 1) * limit;

      const where = q ? { name: { contains: q } } : {};
      
      this.logger.log('Where clause:', where);

      this.logger.log('Ejecutando findMany...');
      const [data, total] = await Promise.all([
        this.prisma.product.findMany({
          where,
          skip,
          take: limit,
          orderBy: { created_at: 'desc' },
        }),
        this.prisma.product.count({ where }),
      ]);

      this.logger.log(`Resultado: ${data.length} productos, total: ${total}`);

      const totalPages = Math.ceil(total / limit);

      if (page > totalPages && total > 0) {
        this.logger.error(`La página ${page} no existe`);
        throw new NotFoundException(`La página ${page} no existe`);
      }

      this.logger.log("Los Productos fueron encontrados");
      return {
        data,
        meta: { page, limit, total, totalPages },
      };
    } catch (error) {
      this.logger.error('Error en findAll:', error);
      throw error;
    }
  }

  async findOne(id: number) {
    try {
      this.logger.log(`findOne llamado con id:${id}`);
      
      const product = await this.prisma.product.findUnique({ where: { id } });
    
      if (!product) {
        this.logger.error(`Producto con id ${id} no encontrado`);
        throw new NotFoundException(`Producto con id ${id} no encontrado`);
      }
      
      this.logger.log("Producto Encontrado");
      return product;
    } catch (error) {
      this.logger.error('Error en findOne:', error);
      throw error;
    }
  }

  async create(dto: ProductDto) {
    try {
      this.logger.log('create llamado con dto:', dto);
      
      const product = await this.prisma.product.create({ data: dto });
      
      if (!product) {
        this.logger.error("Error al crear producto");
        throw new InternalServerErrorException('No se pudo crear el producto');
      }
      
      this.logger.log("Producto Creado");
      return { message: 'Producto creado correctamente', product };
    } catch (error) {
      this.logger.error('Error en create:', error);
      throw error;
    }
  }

  async update(id: number, dto: Partial<ProductDto>) {
    try {
      this.logger.log(`update llamado con id:${id}, dto:`, dto);
      
      const product = await this.prisma.product.update({ 
        where: { id }, 
        data: dto 
      });
      
      if (!product) {
        this.logger.error(`Producto con id ${id} no encontrado`);
        throw new NotFoundException(`Producto con id ${id} no encontrado`);
      }

      this.logger.log(`Producto con id ${id} actualizado correctamente`);
      return product;
    } catch (error) {
      this.logger.error('Error en update:', error);
      throw error;
    }
  }

  async remove(id: number) {
    try {
      this.logger.log(`remove llamado con id:${id}`);
      
      const product = await this.prisma.product.findUnique({ where: { id } });

      if (!product) {
        throw new NotFoundException(`Producto con id ${id} no encontrado`);
      }

      await this.prisma.product.delete({ where: { id } });

      this.logger.log(`Producto con id ${id} eliminado correctamente`);
      return { message: `Producto con id ${id} eliminado correctamente` };
    } catch (error) {
      this.logger.error('Error en remove:', error);
      throw error;
    }
  }
}