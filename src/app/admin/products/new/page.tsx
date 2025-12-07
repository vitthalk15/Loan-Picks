"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea'; // Ensure this exists or use Input
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function NewProductPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);

        const data: Record<string, string> = {};
        formData.forEach((value, key) => {
            data[key] = value.toString();
        });

        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error('Failed to create product');

            toast.success("Product created!");
            router.push('/admin/products');
            router.refresh();
        } catch (error) {
            toast.error("Error creating product. Check console.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 p-8 border border-primary/20">
                <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                <div className="relative z-10 space-y-2">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent">
                        Add New Product
                    </h1>
                    <p className="text-lg text-muted-foreground">
                        Create a new loan product for the platform
                    </p>
                </div>
            </div>

            <Card className="border-2 border-border/50 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-muted/50 to-muted/30 border-b-2">
                    <CardTitle className="text-2xl font-bold flex items-center gap-2">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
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
                                    required 
                                    placeholder="e.g., HDFC Bank" 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Product Name</Label>
                                <Input 
                                    name="name" 
                                    required 
                                    placeholder="e.g., Personal Loan" 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Loan Type</Label>
                                <Input 
                                    name="type" 
                                    required 
                                    placeholder="personal, home, vehicle, etc." 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">APR (%)</Label>
                                <Input 
                                    name="rate_apr" 
                                    type="number" 
                                    step="0.1" 
                                    required 
                                    placeholder="10.5" 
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
                                    required 
                                    placeholder="30000" 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Min Credit Score</Label>
                                <Input 
                                    name="min_credit_score" 
                                    type="number" 
                                    required 
                                    placeholder="700" 
                                    className="h-11 border-2 focus:border-primary transition-colors"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold">Summary</Label>
                            <Input 
                                name="summary" 
                                required 
                                placeholder="Brief description of the loan product..." 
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
                                        Creating...
                                    </>
                                ) : (
                                    'Create Product'
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
