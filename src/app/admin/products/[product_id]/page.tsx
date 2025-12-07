"use client"

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Trash2, Loader2 } from 'lucide-react';
import { Product } from '@/types';

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams();
    const productId = params.product_id as string;
    const [loading, setLoading] = useState(true);
    const [product, setProduct] = useState<Product | null>(null);

    useEffect(() => {
        if (!productId) return;
        fetch(`/api/products/${productId}`)
            .then(res => {
                if (!res.ok) throw new Error("Not found");
                return res.json();
            })
            .then(data => {
                setProduct(data);
                setLoading(false);
            })
            .catch(err => {
                toast.error("Product not found");
                router.push('/admin/products');
            });
    }, [productId, router]);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);
        const data: Record<string, string> = {};
        formData.forEach((value, key) => {
            data[key] = value.toString();
        });

        try {
            const res = await fetch(`/api/products/${productId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error('Failed to update');

            toast.success("Product updated!");
            router.push('/admin/products');
            router.refresh();
        } catch (error) {
            toast.error("Error updating product");
        } finally {
            setLoading(false);
        }
    }

    async function onDelete() {
        if (!confirm("Are you sure?")) return;
        try {
            const res = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete');
            toast.success("Product deleted");
            router.push('/admin/products');
            router.refresh();
        } catch (error) {
            toast.error("Error deleting product");
        }
    }

    if (loading || !product) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center space-y-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                    <p className="text-muted-foreground">Loading product...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 p-8 border border-primary/20">
                <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                <div className="relative z-10 flex items-center justify-between">
                    <div className="space-y-2">
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent">
                            Edit Product
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Update product information
                        </p>
                    </div>
                    <Button 
                        variant="destructive" 
                        size="lg"
                        onClick={onDelete}
                        className="gap-2 shadow-lg hover:shadow-xl transition-all"
                    >
                        <Trash2 className="h-5 w-5" />
                        Delete
                    </Button>
                </div>
            </div>

            <Card className="border-2 border-border/50 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-muted/50 to-muted/30 border-b-2">
                    <CardTitle className="text-2xl font-bold flex items-center gap-2">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </div>
                        Product Details
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={onSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Bank Name</Label>
                                <Input 
                                    name="bank" 
                                    defaultValue={product.bank} 
                                    required 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Product Name</Label>
                                <Input 
                                    name="name" 
                                    defaultValue={product.name} 
                                    required 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Loan Type</Label>
                                <Input 
                                    name="type" 
                                    defaultValue={product.type} 
                                    required 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">APR (%)</Label>
                                <Input 
                                    name="rate_apr" 
                                    type="number" 
                                    step="0.1" 
                                    defaultValue={Number(product.rate_apr)} 
                                    required 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Min Income (₹)</Label>
                                <Input 
                                    name="min_income" 
                                    type="number" 
                                    defaultValue={Number(product.min_income)} 
                                    required 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Min Credit Score</Label>
                                <Input 
                                    name="min_credit_score" 
                                    type="number" 
                                    defaultValue={product.min_credit_score} 
                                    required 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold">Summary</Label>
                            <Input 
                                name="summary" 
                                defaultValue={product.summary || ''} 
                                required 
                                className="h-11 border-2 focus:border-primary transition-colors"
                            />
                        </div>
                        <div className="flex gap-4 pt-4">
                            <Button 
                                type="submit" 
                                className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg hover:shadow-xl transition-all" 
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Updating...
                                    </>
                                ) : (
                                    'Update Product'
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
