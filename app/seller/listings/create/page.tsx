'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  ArrowLeft,
  ArrowRight,
  Shield,
  Ticket,
  Upload,
  Camera,
  CheckCircle,
  FileImage,
  X,
  Loader2,
  AlertTriangle,
  Sparkles,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';
import { calculateOrderAmounts, PLATFORM_CONFIG } from '@/lib/config';
import { getTodayDateInputValue, toEventDateTimeIso } from '@/lib/listing-dates';
import { cn } from '@/lib/utils';

const STEPS = [
  { id: 1, title: 'Dados do ingresso', desc: 'Informacoes do evento' },
  { id: 2, title: 'Print da compra', desc: 'Comprovante de compra' },
  { id: 3, title: 'Print dos ingressos', desc: 'Tela dos ingressos' },
  { id: 4, title: 'Revisao', desc: 'Confirme os dados' },
];

const DEFAULT_PLATFORM_ID = 'ingresse';
const DEFAULT_PLATFORM_NAME = 'Ingresse';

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
    reader.onload = async (e) => {
      try {
        const base64 = (e.target?.result as string).split(',')[1];
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        const { data: { session } } = await supabase.auth.getSession();

        const response = await fetch(`${supabaseUrl}/functions/v1/analyze-proof-image`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token || anonKey}`,
            'Apikey': anonKey || '',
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

export default function CreateListingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [platformId, setPlatformId] = useState(DEFAULT_PLATFORM_ID);
  const [platformName, setPlatformName] = useState(DEFAULT_PLATFORM_NAME);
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
  const parsedPrice = parseFloat(formData.price || '0');
  const parsedQuantity = parseInt(formData.quantity || '0', 10);
  const minEventDate = getTodayDateInputValue();
  const { subtotal, serviceFee, totalAmount } = calculateOrderAmounts(
    Number.isFinite(parsedPrice) ? parsedPrice : 0,
    Number.isFinite(parsedQuantity) ? parsedQuantity : 0
  );

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/auth/login'); return; }
    fetchPlatform();
  }, [user, authLoading]);

  const fetchPlatform = async () => {
    try {
      const { data, error } = await supabase.from('platforms').select('*').eq('active', true).limit(1);

      if (error) {
        console.warn('Falha ao buscar plataformas; usando fallback Ingresse.', error.message);
        setPlatformId(DEFAULT_PLATFORM_ID);
        setPlatformName(DEFAULT_PLATFORM_NAME);
        return;
      }

      if (data && data.length > 0) {
        setPlatformId(data[0].id || DEFAULT_PLATFORM_ID);
        setPlatformName(data[0].name || DEFAULT_PLATFORM_NAME);
        return;
      }

      setPlatformId(DEFAULT_PLATFORM_ID);
      setPlatformName(DEFAULT_PLATFORM_NAME);
    } catch (error) {
      console.warn('Falha ao carregar plataforma; usando fallback Ingresse.', error);
      setPlatformId(DEFAULT_PLATFORM_ID);
      setPlatformName(DEFAULT_PLATFORM_NAME);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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
          ticketType: formData.ticketType === 'INTEIRA' ? 'Inteira' : formData.ticketType === 'MEIA' ? 'Meia' : 'Social',
        }
      : undefined;

    const result = await analyzeImage(file, proofType, eventContext);
    setter({ file, preview, analyzing: false, analysisResult: result });

    if (result?.valid) {
      toast.success('Imagem validada pela IA!');
    } else {
      toast.warning('A IA nao conseguiu validar esta imagem. Verifique se e o print correto.');
    }
  };

  const uploadProof = async (listingId: string, proofNum: 1 | 2) => {
    const proof = proofNum === 1 ? proof1 : proof2;
    const proofLabel = proofNum === 1 ? 'print da compra' : 'print dos ingressos';

    if (!proof.file) {
      throw new Error(`Envie o ${proofLabel} antes de finalizar.`);
    }

    const ext = proof.file.name.split('.').pop();
    const path = `listing-proofs/${listingId}/${proofNum === 1 ? 'compra' : 'ingressos'}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from('proofs')
      .upload(path, proof.file, { upsert: true });

    if (uploadErr) {
      throw new Error(`Nao foi possivel salvar o ${proofLabel}. Tente novamente.`);
    }

    const proofType = proofNum === 1 ? 'PRINT_COMPRA' : 'PRINT_INGRESSOS';

    const { error: insertError } = await supabase.from('listing_proofs').insert({
      listing_id: listingId,
      proof_type: proofType,
      file_url: path,
      extracted_json: proof.analysisResult?.extracted || {},
      validation_status: proof.analysisResult?.valid ? 'approved' : 'pending',
      notes: proof.analysisResult?.reason || null,
    });

    if (insertError) {
      console.warn('Nao foi possivel registrar os metadados do comprovante no banco.', {
        listingId,
        proofType,
        message: insertError.message,
      });
    }

    return path;
  };

  const canGoNext = useCallback(() => {
    switch (step) {
      case 1:
        return formData.eventTitle && formData.eventDate && formData.setor
          && formData.accessType && formData.ticketType && formData.quantity && formData.price;
      case 2:
        return proof1.file !== null && !proof1.analyzing;
      case 3:
        return proof2.file !== null && !proof2.analyzing;
      default:
        return true;
    }
  }, [step, formData, proof1, proof2]);

  const handleSubmit = async () => {
    if (!user) {
      toast.error('Voce precisa estar logado para enviar um anuncio.');
      return;
    }

    if (!platformId) {
      toast.error('Nao foi possivel identificar a plataforma do ingresso.');
      return;
    }

    const price = parseFloat(formData.price);
    const quantity = parseInt(formData.quantity);
    if (isNaN(price) || price <= 0) { toast.error('Preco invalido.'); return; }
    if (isNaN(quantity) || quantity < 1) { toast.error('Quantidade invalida.'); return; }
    if (formData.eventDate < minEventDate) {
      toast.error('A data do evento nao pode estar no passado.');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('listings')
        .insert({
          seller_id: user.id,
          platform_id: platformId,
          event_title: formData.eventTitle,
          event_date_time: toEventDateTimeIso(formData.eventDate),
          setor: formData.setor,
          access_type: formData.accessType as 'PASSAPORTE' | 'DIA_UNICO',
          ticket_type: formData.ticketType as 'INTEIRA' | 'MEIA' | 'SOCIAL',
          quantity_total: quantity,
          quantity_available: quantity,
          price_per_ticket: price,
          status: 'under_review',
        })
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('Falha ao criar anuncio');
      try {
        await Promise.all([uploadProof(data.id, 1), uploadProof(data.id, 2)]);
      } catch (proofError) {
        await supabase.from('listings').delete().eq('id', data.id).eq('seller_id', user.id);
        throw proofError;
      }
      toast.success('Anuncio enviado para revisao!');
      router.push('/seller/dashboard');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao criar anuncio.');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (!canGoNext()) return;

    if (step === 1) {
      if (formData.eventDate < minEventDate) {
        toast.error('A data do evento nao pode estar no passado.');
        return;
      }

      const price = parseFloat(formData.price);
      if (isNaN(price) || price <= 0) {
        toast.error('Preco invalido.');
        return;
      }
    }

    setStep((current) => current + 1);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-lg mx-auto px-4 py-6 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/seller/dashboard" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold">Vender Ingresso</h1>
            <p className="text-sm text-muted-foreground">Etapa {step} de 4</p>
          </div>
        </div>

        <div className="flex items-center gap-1 mb-6">
          {STEPS.map((s) => (
            <div key={s.id} className="flex-1">
              <div className={cn(
                'h-1.5 rounded-full transition-colors',
                step >= s.id ? 'bg-primary' : 'bg-border'
              )} />
            </div>
          ))}
        </div>

        <div className="mb-4">
          <h2 className="text-sm font-semibold">{STEPS[step - 1].title}</h2>
          <p className="text-xs text-muted-foreground">{STEPS[step - 1].desc}</p>
        </div>

        {step === 1 && (
          <Card className="p-4 space-y-4">
            <div className="flex items-center gap-2 p-2.5 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Shield className="h-3.5 w-3.5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-primary">Plataforma: {platformName}</p>
                <p className="text-[10px] text-muted-foreground">Apenas ingressos da Ingresse sao aceitos no momento</p>
              </div>
            </div>

            <div>
              <Label htmlFor="eventTitle">Nome do evento</Label>
              <Input id="eventTitle" placeholder="Ex: Lollapalooza 2025" value={formData.eventTitle}
                onChange={(e) => handleChange('eventTitle', e.target.value)} required className="mt-1.5" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="eventDate">Data do evento</Label>
                <Input id="eventDate" type="date" value={formData.eventDate}
                  onChange={(e) => handleChange('eventDate', e.target.value)} min={minEventDate} required className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="setor">Setor</Label>
                <Input id="setor" placeholder="Ex: Pista Premium" value={formData.setor}
                  onChange={(e) => handleChange('setor', e.target.value)} required className="mt-1.5" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tipo de acesso</Label>
                <Select value={formData.accessType} onValueChange={(v) => handleChange('accessType', v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PASSAPORTE">Passaporte</SelectItem>
                    <SelectItem value="DIA_UNICO">Dia Unico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tipo de ingresso</Label>
                <Select value={formData.ticketType} onValueChange={(v) => handleChange('ticketType', v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione" /></SelectTrigger>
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
                <Input id="quantity" type="number" min={1} max={10} value={formData.quantity}
                  onChange={(e) => handleChange('quantity', e.target.value)} required className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="price">Preco por ingresso (R$)</Label>
                <Input id="price" type="number" step="0.01" min={1} placeholder="0.00" value={formData.price}
                  onChange={(e) => handleChange('price', e.target.value)} required className="mt-1.5" />
              </div>
            </div>
            {formData.price && formData.quantity && (
              <div className="p-3 bg-primary/5 rounded-lg border border-primary/20 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal ({formData.quantity}x)</span>
                  <span className="font-medium">
                    R$ {subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{PLATFORM_CONFIG.SERVICE_FEE_LABEL}</span>
                  <span className="font-medium">
                    R$ {serviceFee.toFixed(2)}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-primary/20">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-medium">Valor cobrado do comprador</span>
                    <span className="font-bold text-primary">
                      R$ {totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </Card>
        )}

        {step === 2 && (
          <ProofUploadStep
            proofType="PRINT_COMPRA"
            description={`Envie um screenshot dos seus pedidos/compras na Ingresse (tela "Minhas Compras" > "Detalhes do pedido"). Pode conter varios eventos. A IA ira procurar especificamente pelo evento "${formData.eventTitle || '[seu evento]'}" e verificar se esta "Aprovado".`}
            proof={proof1}
            onFileChange={(file) => handleFileChange(1, file)}
            eventContext={{
              eventName: formData.eventTitle,
              eventDate: formData.eventDate ? new Date(formData.eventDate).toLocaleDateString('pt-BR') : '',
            }}
          />
        )}

        {step === 3 && (
          <ProofUploadStep
            proofType="PRINT_INGRESSOS"
            description="Envie um screenshot dos seus ingressos na Ingresse. Deve conter: nome do evento, quantidade de ingressos e tipo."
            proof={proof2}
            onFileChange={(file) => handleFileChange(2, file)}
          />
        )}

        {step === 4 && (
          <div className="space-y-4">
            <Card className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary mb-2">
                <Ticket className="h-4 w-4" />
                Dados do ingresso
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <div className="text-muted-foreground">Plataforma</div>
                <div className="font-medium">{platformName}</div>
                <div className="text-muted-foreground">Evento</div>
                <div className="font-medium">{formData.eventTitle}</div>
                <div className="text-muted-foreground">Data</div>
                <div className="font-medium">
                  {formData.eventDate ? new Date(formData.eventDate).toLocaleDateString('pt-BR') : '-'}
                </div>
                <div className="text-muted-foreground">Setor</div>
                <div className="font-medium">{formData.setor}</div>
                <div className="text-muted-foreground">Acesso</div>
                <div className="font-medium">{formData.accessType === 'PASSAPORTE' ? 'Passaporte' : 'Dia Unico'}</div>
                <div className="text-muted-foreground">Tipo</div>
                <div className="font-medium">
                  {formData.ticketType === 'INTEIRA' ? 'Inteira' : formData.ticketType === 'MEIA' ? 'Meia' : 'Social'}
                </div>
                <div className="text-muted-foreground">Quantidade</div>
                <div className="font-medium">{formData.quantity}</div>
                <div className="text-muted-foreground">Preco/un</div>
                <div className="font-bold text-primary">R$ {parseFloat(formData.price || '0').toFixed(2)}</div>
              </div>
            </Card>
            <Card className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary mb-2">
                <Camera className="h-4 w-4" />
                Provas enviadas
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { proof: proof1, label: 'Print da compra' },
                  { proof: proof2, label: 'Print dos ingressos' },
                ].map(({ proof, label }) => (
                  <div key={label} className="rounded-lg border border-border overflow-hidden">
                    {proof.preview ? (
                      <img src={proof.preview} alt={label} className="w-full h-32 object-cover" />
                    ) : (
                      <div className="h-32 flex items-center justify-center bg-muted">
                        <FileImage className="h-8 w-8 text-muted-foreground/30" />
                      </div>
                    )}
                    <div className="px-2 py-1.5 flex items-center justify-between">
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      {proof.analysisResult && (
                        proof.analysisResult.valid
                          ? <CheckCircle className="h-3 w-3 text-success" />
                          : <AlertTriangle className="h-3 w-3 text-warning" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-4 bg-primary/5 border-primary/20">
              <div className="flex items-start gap-3">
                <Shield className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Seu anuncio sera revisado pela equipe antes de ser publicado.
                </p>
              </div>
            </Card>
          </div>
        )}

        <div className="flex gap-3 mt-6">
          {step > 1 && (
            <Button variant="outline" onClick={() => setStep((s) => s - 1)} className="flex-1 h-12" size="lg">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          )}
          {step < 4 ? (
            <Button onClick={handleNext} disabled={!canGoNext()} className="flex-1 h-12" size="lg">
              Proximo
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={loading} className="flex-1 h-12" size="lg">
              {loading ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Enviando...</>
              ) : (
                <><CheckCircle className="h-4 w-4 mr-2" />Enviar para revisao</>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function ProofUploadStep({
  proofType,
  description,
  proof,
  onFileChange,
  eventContext,
}: {
  proofType: string;
  description: string;
  proof: ProofState;
  onFileChange: (file: File | null) => void;
  eventContext?: { eventName: string; eventDate: string };
}) {
  const result = proof.analysisResult;
  const aiStatusLabel = result?.valid ? 'IA aprovou este print' : 'IA pediu revisao deste print';

  return (
    <div className="space-y-4">
      {eventContext && eventContext.eventName && (
        <Card className="p-3 bg-blue-50 border-blue-200">
          <div className="flex items-start gap-2">
            <Sparkles className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-blue-900 mb-1">A IA vai procurar:</p>
              <ul className="text-xs text-blue-800 space-y-0.5">
                <li>Evento: <strong>{eventContext.eventName}</strong></li>
                <li>Data: <strong>{eventContext.eventDate}</strong></li>
                <li>Status: <strong>Aprovado</strong></li>
              </ul>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-4">
        <p className="text-xs text-muted-foreground leading-relaxed mb-4">{description}</p>

        {proof.preview ? (
          <div className="relative rounded-lg border border-border overflow-hidden">
            <img src={proof.preview} alt="Proof" className="w-full max-h-64 object-contain bg-muted" />
            <button
              onClick={() => onFileChange(null)}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-background/90 border border-border flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            {proof.analyzing && (
              <div className="absolute inset-0 bg-background/60 flex flex-col items-center justify-center gap-2">
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
                <span className="text-xs font-medium">Analisando com IA...</span>
              </div>
            )}
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center h-48 rounded-lg border-2 border-dashed border-border hover:border-primary/40 transition-colors cursor-pointer bg-muted/30">
            <Upload className="h-8 w-8 text-muted-foreground/40 mb-2" />
            <span className="text-sm font-medium text-muted-foreground">Clique para enviar</span>
            <span className="text-xs text-muted-foreground/60 mt-1">PNG, JPG ate 10MB</span>
            <input type="file" accept="image/*" className="hidden"
              onChange={(e) => onFileChange(e.target.files?.[0] || null)} />
          </label>
        )}
      </Card>

      {result && !proof.analyzing && (
        <Card className={cn(
          'p-4 border',
          result.valid ? 'bg-success/5 border-success/20' : 'bg-warning/5 border-warning/20'
        )}>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className={cn('h-4 w-4', result.valid ? 'text-success' : 'text-warning')} />
            <span className={cn('text-sm font-semibold', result.valid ? 'text-success' : 'text-warning')}>
              {aiStatusLabel}
            </span>
            <span className="ml-auto text-[10px] uppercase tracking-wider text-muted-foreground">
              Confianca: {result.confidence === 'high' ? 'Alta' : result.confidence === 'medium' ? 'Media' : 'Baixa'}
            </span>
          </div>

          {result.findings.length > 0 && (
            <ul className="space-y-1 mt-2">
              {result.findings.map((f, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                  <Info className="h-3 w-3 flex-shrink-0 mt-0.5 text-muted-foreground/60" />
                  {f}
                </li>
              ))}
            </ul>
          )}

          {Object.keys(result.extracted || {}).length > 0 && (
            <div className="mt-3 pt-3 border-t border-border/40 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {Object.entries(result.extracted).map(([k, v]) => v ? (
                <div key={k}>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground/60">{k.replace(/_/g, ' ')}</p>
                  <p className="text-xs font-medium truncate">{v}</p>
                </div>
              ) : null)}
            </div>
          )}

          {!result.valid && (
            <p className="mt-3 text-xs text-warning font-medium">
              A IA encontrou inconsistencias. Voce pode continuar, mas a equipe vai revisar esse print manualmente.
            </p>
          )}
        </Card>
      )}
    </div>
  );
}
