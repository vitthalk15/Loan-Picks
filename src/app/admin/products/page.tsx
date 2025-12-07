import Link from 'next/link';
import { prisma } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { MOCK_PRODUCTS } from '@/lib/mock-data';
import { Product } from '@/types';

export default async function AdminProductsPage() {
    let products: Product[] = [];
    try {
        if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
            throw new Error("No DB");
        }
        const dbProducts = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
        products = dbProducts.map(p => ({
            ...p,
            rate_apr: p.rate_apr.toString(),
            min_income: Number(p.min_income),
            processing_fee_pct: p.processing_fee_pct.toString(),
        })) as Product[];
    } catch (e) {
        products = MOCK_PRODUCTS;
    }

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent">
                        Product Management
                    </h1>
                    <p className="text-muted-foreground">Manage all loan products in the system</p>
                </div>
                <Link href="/admin/products/new">
                    <Button className="gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg hover:shadow-xl transition-all">
                        <Plus className="h-4 w-4" /> Add Product
                    </Button>
                </Link>
            </div>

            <div className="rounded-xl border-2 border-border/50 bg-background shadow-lg overflow-hidden">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm">
                        <thead className="bg-gradient-to-r from-muted/50 to-muted/30 border-b-2 border-border/50">
                            <tr>
                                <th className="h-14 px-6 align-middle font-semibold text-foreground">Product Name</th>
                                <th className="h-14 px-6 align-middle font-semibold text-foreground">Bank</th>
                                <th className="h-14 px-6 align-middle font-semibold text-foreground">Type</th>
                                <th className="h-14 px-6 align-middle font-semibold text-foreground">APR</th>
                                <th className="h-14 px-6 align-middle font-semibold text-foreground">Status</th>
                                <th className="h-14 px-6 align-middle font-semibold text-foreground">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {products.map((product) => (
                                <tr 
                                    key={product.id} 
                                    className="border-b border-border/30 transition-all hover:bg-gradient-to-r hover:from-primary/5 hover:to-purple-500/5"
                                >
                                    <td className="p-5 align-middle">
                                        <Link 
                                            href={`/admin/products/${product.id}`}
                                            className="font-semibold text-foreground hover:text-primary transition-colors"
                                        >
                                            {product.name}
                                        </Link>
                                    </td>
                                    <td className="p-5 align-middle text-muted-foreground">{product.bank}</td>
                                    <td className="p-5 align-middle">
                                        <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary capitalize">
                                            {product.type}
                                        </span>
                                    </td>
                                    <td className="p-5 align-middle">
                                        <span className="font-bold text-primary">{Number(product.rate_apr)}%</span>
                                    </td>
                                    <td className="p-5 align-middle">
                                        <span className="inline-flex items-center rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                            Active
                                        </span>
                                    </td>
                                    <td className="p-5 align-middle">
                                        <Link href={`/admin/products/${product.id}`}>
                                            <Button variant="ghost" size="sm" className="h-8">
                                                Edit
                                            </Button>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {products.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-12 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="p-4 rounded-full bg-muted">
                                                <Plus className="h-8 w-8 text-muted-foreground" />
                                            </div>
                                            <p className="text-lg font-semibold text-foreground">No products found</p>
                                            <p className="text-muted-foreground">Get started by adding your first product.</p>
                                            <Link href="/admin/products/new">
                                                <Button className="mt-2 gap-2">
                                                    <Plus className="h-4 w-4" /> Add Product
                                                </Button>
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
