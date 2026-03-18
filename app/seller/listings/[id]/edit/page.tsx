'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle,
  FileImage,
  Info,
  Loader2,
  Shield,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/context';
import { Navbar } from '@/components/shared/navbar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { calculateOrderAmounts, PLATFORM_CONFIG } from '@/lib/config';
import { supabase } from '@/lib/supabase/client';
import { getTodayDateInputValue, toEventDateInputValue, toEventDateTimeIso } from '@/lib/listing-dates';
import { cn } from '@/lib/utils';

interface ProofState {
  file: File | null;
  preview: string;
  analyzing: boolean;
  analysisResult: {
    valid: boolean;
    confidence: 'high' | 'medium' | 'low';
    findings: string[];
    extracted: Record<string, string>;
    reason?: string;
  } | null;
}

const emptyProof = (): ProofState => ({
  file: null,
  preview: '',
  analyzing: false,
  analysisResult: null,
});

async function analyzeImage(
  file: File,
  proofType: string,
  eventContext?: { eventName: string; eventDate: string; ticketType: string }
): Promise<ProofState['analysisResult']> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const base64 = (event.target?.result as string).split(',')[1];
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const response = await fetch(`${supabaseUrl}/functions/v1/analyze-proof-image`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session?.access_token || anonKey}`,
            Apikey: anonKey || '',
          },
          body: JSON.stringify({
            imageBase64: base64,
            proofType,
            eventContext,
          }),
        });

        if (!response.ok) throw new Error('Analysis failed');
        const result = await response.json();
        resolve(result);
      } catch {
        resolve({
          valid: false,
          confidence: 'low',
          findings: ['Nao foi possivel analisar automaticamente'],
          extracted: {},
          reason: 'Erro na analise',
        });
      }
    };
    reader.readAsDataURL(file);
  });
}

async function clearStoredProofVariants(listingId: string, baseName: 'compra' | 'ingressos') {
  const folder = `listing-proofs/${listingId}`;
  const { data: files, error } = await supabase.storage.from('proofs').list(folder, { limit: 20 });

  if (error) {
    console.warn('Nao foi possivel listar os comprovantes anteriores.', error.message);
    return;
  }

  const pathsToRemove = (files || [])
    .filter((file: any) => file.name?.startsWith(`${baseName}.`))
    .map((file: any) => `${folder}/${file.name}`);

  if (pathsToRemove.length > 0) {
    await supabase.storage.from('proofs').remove(pathsToRemove);
  }
}

function isMissingProofsTableError(message?: string) {
  if (!message) return false;

  return (
    message.includes('listing_proofs') ||
    message.includes('relation') ||
    message.includes('does not exist') ||
    message.includes('Could not find the table')
  );
}

export default function EditListingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const listingId = params?.id;
  const [listing, setListing] = useState<any>(null);
  const [formData, setFormData] = useState({
    eventTitle: '',
    eventDate: '',
    setor: '',
    accessType: '',
    ticketType: '',
    quantity: '1',
    price: '',
  });
  const [proof1, setProof1] = useState<ProofState>(emptyProof());
  const [proof2, setProof2] = useState<ProofState>(emptyProof());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const parsedPrice = parseFloat(formData.price || '0');
  const parsedQuantity = parseInt(formData.quantity || '0', 10);
  const minEventDate = getTodayDateInputValue();
  const { subtotal, serviceFee, totalAmount } = calculateOrderAmounts(
    Number.isFinite(parsedPrice) ? parsedPrice : 0,
    Number.isFinite(parsedQuantity) ? parsedQuantity : 0
  );

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (!listingId) return;

    let active = true;

    (async () => {
      const { data } = await supabase
        .from('listings')
        .select('*')
        .eq('id', listingId)
        .eq('seller_id', user.id)
        .maybeSingle();

      if (!active) return;

      if (!data || data.status !== 'rejected') {
        router.push('/seller/dashboard');
        return;
      }

      setListing(data);
      setFormData({
        eventTitle: data.event_title || '',
        eventDate: toEventDateInputValue(data.event_date_time),
        setor: data.setor || '',
        accessType: data.access_type || '',
        ticketType: data.ticket_type || '',
        quantity: String(data.quantity_total || '1'),
        price: String(data.price_per_ticket || ''),
      });
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [authLoading, listingId, router, user]);

  const handleChange = (field: string, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const handleFileChange = async (proofNum: 1 | 2, file: File | null) => {
    const setter = proofNum === 1 ? setProof1 : setProof2;
    const proofType = proofNum === 1 ? 'PRINT_COMPRA' : 'PRINT_INGRESSOS';

    if (!file) {
      setter(emptyProof());
      return;
    }

    const preview = URL.createObjectURL(file);
    setter({ file, preview, analyzing: true, analysisResult: null });

    const eventContext = formData.eventTitle && formData.eventDate && formData.ticketType
      ? {
          eventName: formData.eventTitle,
          eventDate: new Date(formData.eventDate).toLocaleDateString('pt-BR'),
          ticketType:
            formData.ticketType === 'INTEIRA' ? 'Inteira' : formData.ticketType === 'MEIA' ? 'Meia' : 'Social',
        }
      : undefined;

    const result = await analyzeImage(file, proofType, eventContext);
    setter({ file, preview, analyzing: false, analysisResult: result });
  };

  const replaceProof = async (targetListingId: string, proofNum: 1 | 2) => {
    const proof = proofNum === 1 ? proof1 : proof2;

    if (!proof.file) return;

    const ext = proof.file.name.split('.').pop() || 'png';
    const baseName = proofNum === 1 ? 'compra' : 'ingressos';
    const proofType = proofNum === 1 ? 'PRINT_COMPRA' : 'PRINT_INGRESSOS';
    const path = `listing-proofs/${targetListingId}/${baseName}.${ext}`;

    await clearStoredProofVariants(targetListingId, baseName);

    const { error: uploadError } = await supabase.storage.from('proofs').upload(path, proof.file, { upsert: true });
    if (uploadError) {
      throw new Error(`Nao foi possivel salvar o ${baseName === 'compra' ? 'print da compra' : 'print dos ingressos'}.`);
    }

    const deleteResult = await supabase
      .from('listing_proofs')
      .delete()
      .eq('listing_id', targetListingId)
      .eq('proof_type', proofType);

    if (deleteResult.error && !isMissingProofsTableError(deleteResult.error.message)) {
      console.warn('Nao foi possivel limpar os metadados antigos do comprovante.', deleteResult.error.message);
    }

    const insertResult = await supabase.from('listing_proofs').insert({
      listing_id: targetListingId,
      proof_type: proofType,
      file_url: path,
      extracted_json: proof.analysisResult?.extracted || {},
      validation_status: proof.analysisResult?.valid ? 'approved' : 'pending',
      notes: proof.analysisResult?.reason || null,
    });

    if (insertResult.error && !isMissingProofsTableError(insertResult.error.message)) {
      console.warn('Nao foi possivel registrar os metadados do comprovante.', insertResult.error.message);
    }
  };

  const handleSubmit = async () => {
    if (!user || !listing) return;

    const price = parseFloat(formData.price);
    const quantity = parseInt(formData.quantity, 10);

    if (!formData.eventTitle || !formData.eventDate || !formData.setor || !formData.accessType || !formData.ticketType) {
      toast.error('Preencha todos os dados do anuncio.');
      return;
    }

    if (formData.eventDate < minEventDate) {
      toast.error('A data do evento nao pode estar no passado.');
      return;
    }

    if (isNaN(price) || price <= 0) {
      toast.error('Informe um preco valido.');
      return;
    }

    if (isNaN(quantity) || quantity < 1) {
      toast.error('Informe uma quantidade valida.');
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from('listings')
      .update({
        event_title: formData.eventTitle,
        event_date_time: toEventDateTimeIso(formData.eventDate),
        setor: formData.setor,
        access_type: formData.accessType as 'PASSAPORTE' | 'DIA_UNICO',
        ticket_type: formData.ticketType as 'INTEIRA' | 'MEIA' | 'SOCIAL',
        price_per_ticket: price,
        quantity_total: quantity,
        quantity_available: quantity,
        status: 'under_review',
        rejection_reason: null,
      })
      .eq('id', listing.id)
      .eq('seller_id', user.id);

    if (error) {
      toast.error('Erro ao salvar as correcoes do anuncio.');
      setSaving(false);
      return;
    }

    try {
      await Promise.all([replaceProof(listing.id, 1), replaceProof(listing.id, 2)]);
    } catch (proofError: any) {
      toast.error(proofError.message || 'Nao foi possivel atualizar os comprovantes.');
      setSaving(false);
      return;
    }

    toast.success('Anuncio corrigido e reenviado para analise.');
    router.push('/seller/dashboard');
    router.refresh();
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-6 pb-24">
        <Link href="/seller/dashboard">
          <Button variant="ghost" size="sm" className="mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <Card className="mb-6 border-warning/30 bg-warning/10 p-4">
          <div className="flex gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-warning" />
            <div>
              <p className="text-sm font-semibold text-warning">Anuncio rejeitado</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{listing.rejection_reason}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Corrija os dados abaixo. Se a rejeicao foi por comprovante, envie novos prints antes de reenviar.
              </p>
            </div>
          </div>
        </Card>

        <div className="mb-6">
          <h1 className="text-xl font-bold">Corrigir e reenviar anuncio</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ajuste o anuncio completo e envie novos comprovantes quando necessario.
          </p>
        </div>

        <div className="space-y-4">
          <Card className="space-y-4 p-5">
            <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3">
              <Shield className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs font-medium text-primary">Revisao manual</p>
                <p className="text-[11px] text-muted-foreground">Tudo que voce corrigir volta para analise da equipe.</p>
              </div>
            </div>

            <div>
              <Label htmlFor="eventTitle">Nome do evento</Label>
              <Input
                id="eventTitle"
                value={formData.eventTitle}
                onChange={(event) => handleChange('eventTitle', event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="eventDate">Data do evento</Label>
                <Input
                  id="eventDate"
                  type="date"
                  value={formData.eventDate}
                  min={minEventDate}
                  onChange={(event) => handleChange('eventDate', event.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="setor">Setor</Label>
                <Input
                  id="setor"
                  value={formData.setor}
                  onChange={(event) => handleChange('setor', event.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tipo de acesso</Label>
                <Select value={formData.accessType} onValueChange={(value) => handleChange('accessType', value)}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PASSAPORTE">Passaporte</SelectItem>
                    <SelectItem value="DIA_UNICO">Dia Unico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tipo de ingresso</Label>
                <Select value={formData.ticketType} onValueChange={(value) => handleChange('ticketType', value)}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INTEIRA">Inteira</SelectItem>
                    <SelectItem value="MEIA">Meia</SelectItem>
                    <SelectItem value="SOCIAL">Social</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="quantity">Quantidade</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(event) => handleChange('quantity', event.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="price">Preco por ingresso (R$)</Label>
                <Input
                  id="price"
                  type="number"
                  min="1"
                  step="0.01"
                  value={formData.price}
                  onChange={(event) => handleChange('price', event.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>

            {formData.price && formData.quantity ? (
              <div className="space-y-1.5 rounded-lg border border-primary/20 bg-primary/5 p-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal ({formData.quantity}x)</span>
                  <span className="font-medium">R$ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{PLATFORM_CONFIG.SERVICE_FEE_LABEL}</span>
                  <span className="font-medium">R$ {serviceFee.toFixed(2)}</span>
                </div>
                <div className="border-t border-primary/20 pt-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-muted-foreground">Valor cobrado do comprador</span>
                    <span className="font-bold text-primary">R$ {totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ) : null}
          </Card>

          <ProofUploadCard
            title="Novo print da compra"
            description="Envie um novo screenshot da tela de compra se precisar substituir o comprovante anterior."
            proof={proof1}
            onFileChange={(file) => handleFileChange(1, file)}
          />

          <ProofUploadCard
            title="Novo print dos ingressos"
            description="Envie um novo screenshot da tela dos ingressos para substituir o arquivo anterior."
            proof={proof2}
            onFileChange={(file) => handleFileChange(2, file)}
          />

          <Button onClick={handleSubmit} disabled={saving || proof1.analyzing || proof2.analyzing} className="w-full">
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Reenviando...
              </>
            ) : (
              'Salvar correcao e reenviar'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function ProofUploadCard({
  title,
  description,
  proof,
  onFileChange,
}: {
  title: string;
  description: string;
  proof: ProofState;
  onFileChange: (file: File | null) => void;
}) {
  const result = proof.analysisResult;
  const aiStatusLabel = result?.valid ? 'IA aprovou este print' : 'IA pediu revisao deste print';

  return (
    <Card className="space-y-4 p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Camera className="h-4 w-4" />
        {title}
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>

      {proof.preview ? (
        <div className="relative overflow-hidden rounded-lg border border-border">
          <img src={proof.preview} alt={title} className="max-h-72 w-full object-contain bg-muted" />
          <button
            onClick={() => onFileChange(null)}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background/90 transition-colors hover:bg-destructive hover:text-destructive-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          {proof.analyzing ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="text-xs font-medium">Analisando com IA...</span>
            </div>
          ) : null}
        </div>
      ) : (
        <label className="flex h-48 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 transition-colors hover:border-primary/40">
          <Upload className="mb-2 h-8 w-8 text-muted-foreground/40" />
          <span className="text-sm font-medium text-muted-foreground">Clique para enviar um novo print</span>
          <span className="mt-1 text-xs text-muted-foreground/60">PNG, JPG ate 10MB</span>
          <input type="file" accept="image/*" className="hidden" onChange={(event) => onFileChange(event.target.files?.[0] || null)} />
        </label>
      )}

      {result && !proof.analyzing ? (
        <Card
          className={cn(
            'border p-4',
            result.valid ? 'border-success/20 bg-success/5' : 'border-warning/20 bg-warning/5'
          )}
        >
          <div className="mb-2 flex items-center gap-2">
            {result.valid ? (
              <CheckCircle className="h-4 w-4 text-success" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-warning" />
            )}
            <span className={cn('text-sm font-semibold', result.valid ? 'text-success' : 'text-warning')}>
              {aiStatusLabel}
            </span>
            <span className="ml-auto text-[10px] uppercase tracking-wider text-muted-foreground">
              Confianca: {result.confidence === 'high' ? 'Alta' : result.confidence === 'medium' ? 'Media' : 'Baixa'}
            </span>
          </div>

          {result.findings.length > 0 ? (
            <ul className="space-y-1">
              {result.findings.map((finding, index) => (
                <li key={index} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                  <Info className="mt-0.5 h-3 w-3 flex-shrink-0 text-muted-foreground/60" />
                  {finding}
                </li>
              ))}
            </ul>
          ) : null}

          {Object.keys(result.extracted || {}).length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-border/40 pt-3">
              {Object.entries(result.extracted).map(([key, value]) =>
                value ? (
                  <div key={key}>
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground/60">{key.replace(/_/g, ' ')}</p>
                    <p className="truncate text-xs font-medium">{value}</p>
                  </div>
                ) : null
              )}
            </div>
          ) : null}

          {!result.valid ? (
            <p className="mt-3 text-xs font-medium text-warning">
              A IA encontrou inconsistencias. Se esse print estiver correto, ele ainda pode ser revisado manualmente pela equipe.
            </p>
          ) : null}
        </Card>
      ) : proof.preview ? (
        <div className="rounded-lg border border-dashed border-border p-4 text-center">
          <FileImage className="mx-auto mb-2 h-6 w-6 text-muted-foreground/40" />
          <p className="text-xs text-muted-foreground">Esse novo print sera enviado no reenvio do anuncio.</p>
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/5 px-2.5 py-1 text-[10px] font-medium text-primary">
            <Sparkles className="h-3 w-3" />
            Substitui o comprovante anterior
          </div>
        </div>
      ) : null}
    </Card>
  );
}
