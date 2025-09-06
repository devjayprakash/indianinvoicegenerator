"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { amountToIndianWords } from "@/lib/amountToWords";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import { FileDown, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

type Item = { description: string; amount: string };
type Theme = "classic" | "modern" | "minimal";
type TaxType = "IGST" | "CGST";

export default function InvoicePage() {
  const [invoiceTitle, setInvoiceTitle] = useState("TAX INVOICE");
  const [fromLogo, setFromLogo] = useState<string | null>(null);
  const [fromName, setFromName] = useState("");
  const [fromAddress, setFromAddress] = useState("");
  const [fromPan, setFromPan] = useState("");
  const [fromGstin, setFromGstin] = useState("");

  const [toName, setToName] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [toGstin, setToGstin] = useState("");

  const [items, setItems] = useState<Item[]>([{ description: "", amount: "" }]);

  const [taxType, setTaxType] = useState<TaxType>("IGST");
  const [gstRate, setGstRate] = useState<number>(18);

  const [accHolder, setAccHolder] = useState("");
  const [accNumber, setAccNumber] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [bankName, setBankName] = useState("");
  const [branch, setBranch] = useState("");

  const [contactNote, setContactNote] = useState(
    "If you have any questions please contact on"
  );
  const [contactValue, setContactValue] = useState("");

  const [theme, setTheme] = useState<Theme>("classic");

  const STORAGE_KEY = "invoice_state_v1";

  // Load persisted state on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (typeof saved.invoiceTitle === "string")
        setInvoiceTitle(saved.invoiceTitle);
      if (typeof saved.fromLogo === "string" || saved.fromLogo === null)
        setFromLogo(saved.fromLogo ?? null);
      if (typeof saved.fromName === "string") setFromName(saved.fromName);
      if (typeof saved.fromAddress === "string")
        setFromAddress(saved.fromAddress);
      if (typeof saved.fromPan === "string") setFromPan(saved.fromPan);
      if (typeof saved.fromGstin === "string") setFromGstin(saved.fromGstin);
      if (typeof saved.toName === "string") setToName(saved.toName);
      if (typeof saved.toAddress === "string") setToAddress(saved.toAddress);
      if (typeof saved.toGstin === "string") setToGstin(saved.toGstin);
      if (Array.isArray(saved.items)) setItems(saved.items as Item[]);
      if (saved.taxType === "IGST" || saved.taxType === "CGST")
        setTaxType(saved.taxType);
      if (typeof saved.gstRate === "number") setGstRate(saved.gstRate);
      if (typeof saved.accHolder === "string") setAccHolder(saved.accHolder);
      if (typeof saved.accNumber === "string") setAccNumber(saved.accNumber);
      if (typeof saved.ifsc === "string") setIfsc(saved.ifsc);
      if (typeof saved.bankName === "string") setBankName(saved.bankName);
      if (typeof saved.branch === "string") setBranch(saved.branch);
      if (typeof saved.contactNote === "string")
        setContactNote(saved.contactNote);
      if (typeof saved.contactValue === "string")
        setContactValue(saved.contactValue);
      if (
        saved.theme === "classic" ||
        saved.theme === "modern" ||
        saved.theme === "minimal"
      )
        setTheme(saved.theme);
    } catch {
      // ignore parsing/storage errors
    }
  }, []);

  // Persist on change
  useEffect(() => {
    try {
      const state = {
        invoiceTitle,
        fromLogo,
        fromName,
        fromAddress,
        fromPan,
        fromGstin,
        toName,
        toAddress,
        toGstin,
        items,
        taxType,
        gstRate,
        accHolder,
        accNumber,
        ifsc,
        bankName,
        branch,
        contactNote,
        contactValue,
        theme,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [
    invoiceTitle,
    fromLogo,
    fromName,
    fromAddress,
    fromPan,
    fromGstin,
    toName,
    toAddress,
    toGstin,
    items,
    taxType,
    gstRate,
    accHolder,
    accNumber,
    ifsc,
    bankName,
    branch,
    contactNote,
    contactValue,
    theme,
  ]);

  function handleClearAll() {
    setInvoiceTitle("TAX INVOICE");
    setFromLogo(null);
    setFromName("");
    setFromAddress("");
    setFromPan("");
    setFromGstin("");
    setToName("");
    setToAddress("");
    setToGstin("");
    setItems([{ description: "", amount: "" }]);
    setTaxType("IGST");
    setGstRate(18);
    setAccHolder("");
    setAccNumber("");
    setIfsc("");
    setBankName("");
    setBranch("");
    setContactNote("If you have any questions please contact on");
    setContactValue("");
    setTheme("classic");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  const previewRef = useRef<HTMLDivElement>(null);

  const subTotal = useMemo(() => {
    return items.reduce((sum, it) => sum + (parseFloat(it.amount) || 0), 0);
  }, [items]);

  const taxValues = useMemo(() => {
    const rate = Math.max(0, gstRate);
    if (taxType === "IGST") {
      const igst = (subTotal * rate) / 100;
      return { igst, cgst: 0, sgst: 0 };
    }
    const half = rate / 2;
    const cgst = (subTotal * half) / 100;
    const sgst = (subTotal * half) / 100;
    return { igst: 0, cgst, sgst };
  }, [gstRate, subTotal, taxType]);

  const grandTotal = useMemo(() => {
    return subTotal + taxValues.igst + taxValues.cgst + taxValues.sgst;
  }, [subTotal, taxValues]);

  const amountWords = useMemo(
    () => amountToIndianWords(grandTotal),
    [grandTotal]
  );

  function handleAddItem() {
    setItems((prev) => [...prev, { description: "", amount: "" }]);
  }

  function handleRemoveItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleDownloadPDF() {
    if (!previewRef.current) return;
    const dataUrl = await toPng(previewRef.current, {
      cacheBust: true,
      pixelRatio: 2,
    });
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "a4",
    });
    const imgProps = (
      jsPDF as unknown as {
        API: {
          getImageProperties: (data: string) => {
            width: number;
            height: number;
          };
        };
      }
    ).API.getImageProperties(dataUrl);
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const ratio = Math.min(
      pageWidth / imgProps.width,
      pageHeight / imgProps.height
    );
    const imgWidth = imgProps.width * ratio;
    const imgHeight = imgProps.height * ratio;
    const x = (pageWidth - imgWidth) / 2;
    const y = 24;
    pdf.addImage(dataUrl, "PNG", x, y, imgWidth, imgHeight);
    pdf.save("invoice.pdf");
  }

  function onLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFromLogo(String(reader.result));
    reader.readAsDataURL(file);
  }

  const anyBank = accHolder || accNumber || ifsc || bankName || branch;

  const themeStyles: Record<
    Theme,
    { header: string; border: string; title: string; accent: string }
  > = {
    classic: {
      header: "bg-zinc-50",
      border: "border-zinc-200",
      title: "text-zinc-950",
      accent: "text-indigo-600",
    },
    modern: {
      header: "bg-indigo-600 text-white",
      border: "border-indigo-100",
      title: "text-white",
      accent: "text-indigo-100",
    },
    minimal: {
      header: "bg-transparent",
      border: "border-zinc-200",
      title: "text-zinc-900",
      accent: "text-zinc-600",
    },
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,520px)_1fr]">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Bill From</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="invoiceTitle">Invoice title</Label>
                <Input
                  id="invoiceTitle"
                  value={invoiceTitle}
                  onChange={(e) => setInvoiceTitle(e.target.value)}
                  placeholder="TAX INVOICE"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Party logo</Label>
                <div className="flex items-center gap-3">
                  <Input type="file" accept="image/*" onChange={onLogoChange} />
                  <div className="text-xs text-zinc-500">
                    PNG/JPG, recommended square
                  </div>
                </div>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="fromName">Party name</Label>
                <Input
                  id="fromName"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="fromAddress">Address</Label>
                <Textarea
                  id="fromAddress"
                  rows={3}
                  value={fromAddress}
                  onChange={(e) => setFromAddress(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fromPan">PAN number</Label>
                <Input
                  id="fromPan"
                  value={fromPan}
                  onChange={(e) => setFromPan(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fromGstin">GSTIN number</Label>
                <Input
                  id="fromGstin"
                  value={fromGstin}
                  onChange={(e) => setFromGstin(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bill To</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="toName">Party name</Label>
              <Input
                id="toName"
                value={toName}
                onChange={(e) => setToName(e.target.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="toAddress">Address</Label>
              <Textarea
                id="toAddress"
                rows={3}
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="toGstin">GSTIN number</Label>
              <Input
                id="toGstin"
                value={toGstin}
                onChange={(e) => setToGstin(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Items</CardTitle>
            <Button
              variant="secondary"
              onClick={handleAddItem}
              className="gap-2"
            >
              <Plus className="h-4 w-4" /> Add item
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_140px_40px]"
              >
                <Input
                  placeholder="Description"
                  value={it.description}
                  onChange={(e) => {
                    const v = e.target.value;
                    setItems((prev) =>
                      prev.map((p, i) =>
                        i === idx ? { ...p, description: v } : p
                      )
                    );
                  }}
                />
                <Input
                  placeholder="Amount"
                  type="number"
                  inputMode="decimal"
                  value={it.amount}
                  onChange={(e) => {
                    const v = e.target.value;
                    setItems((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, amount: v } : p))
                    );
                  }}
                />
                <Button
                  variant="ghost"
                  className="text-zinc-500 hover:text-red-600"
                  onClick={() => handleRemoveItem(idx)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tax & Banking</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Tax type</Label>
              <Select
                value={taxType}
                onValueChange={(v) => setTaxType(v as TaxType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tax" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IGST">IGST</SelectItem>
                  <SelectItem value="CGST">CGST + SGST</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="gstRate">GST rate (%)</Label>
              <Input
                id="gstRate"
                type="number"
                inputMode="decimal"
                value={gstRate}
                onChange={(e) => setGstRate(parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="accHolder">Account holder name</Label>
              <Input
                id="accHolder"
                value={accHolder}
                onChange={(e) => setAccHolder(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accNumber">Bank account number</Label>
              <Input
                id="accNumber"
                value={accNumber}
                onChange={(e) => setAccNumber(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ifsc">IFSC Code</Label>
              <Input
                id="ifsc"
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank name</Label>
              <Input
                id="bankName"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch">Branch</Label>
              <Input
                id="branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="contactNote">Note</Label>
              <Input
                id="contactNote"
                value={contactNote}
                onChange={(e) => setContactNote(e.target.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="contactValue">Contact info</Label>
              <Input
                id="contactValue"
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <Button variant="outline" className="gap-2" onClick={handleClearAll}>
            <Trash2 className="h-4 w-4" /> Clear all fields
          </Button>
          <Button className="gap-2" onClick={handleDownloadPDF}>
            <FileDown className="h-4 w-4" /> Download PDF
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Preview</CardTitle>
            <div className="flex items-center gap-2">
              <Label className="text-xs">Theme</Label>
              <Select value={theme} onValueChange={(v) => setTheme(v as Theme)}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="classic">Classic</SelectItem>
                  <SelectItem value="modern">Modern</SelectItem>
                  <SelectItem value="minimal">Minimal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <motion.div
              ref={previewRef}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className={cn(
                "mx-auto w-full max-w-[900px] rounded-lg border bg-white p-8 shadow-sm",
                themeStyles[theme].border
              )}
            >
              <div
                className={cn(
                  "flex items-start justify-between rounded-md px-6 py-4",
                  themeStyles[theme].header
                )}
              >
                <div className="flex items-center gap-4">
                  {fromLogo ? (
                    <div className="h-14 w-14 rounded border border-zinc-200 bg-white/70 shadow-sm overflow-hidden flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={fromLogo}
                        alt="Logo"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div>
                    <div
                      className={cn(
                        "text-xl font-semibold",
                        themeStyles[theme].title
                      )}
                    >
                      {fromName || "Your Company"}
                    </div>
                    <div className={cn("text-xs", themeStyles[theme].accent)}>
                      {fromAddress || "Address line"}
                    </div>
                  </div>
                </div>
                <div
                  className={cn("text-2xl font-bold", themeStyles[theme].title)}
                >
                  {invoiceTitle || "TAX INVOICE"}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-md border border-zinc-200 p-4">
                  <div className="text-xs font-semibold text-zinc-700">
                    Bill From
                  </div>
                  <div className="mt-1 text-lg font-bold text-black">
                    {fromName || "Your Company"}
                  </div>
                  <div className="text-sm text-zinc-900 whitespace-pre-wrap">
                    {fromAddress || ""}
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-1 text-sm text-zinc-900">
                    {fromPan ? <div>PAN: {fromPan}</div> : null}
                    {fromGstin ? <div>GSTIN: {fromGstin}</div> : null}
                  </div>
                </div>
                <div className="rounded-md border border-zinc-200 p-4">
                  <div className="text-xs font-semibold text-zinc-700">
                    Bill To
                  </div>
                  <div className="mt-1 text-lg font-bold text-black">
                    {toName || "Customer Name"}
                  </div>
                  <div className="text-sm text-zinc-900 whitespace-pre-wrap">
                    {toAddress || ""}
                  </div>
                  <div className="mt-2 text-sm text-zinc-900">
                    {toGstin ? <>GSTIN: {toGstin}</> : null}
                  </div>
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-md border border-zinc-200">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-100 text-zinc-900">
                    <tr>
                      <th className="px-4 py-2 text-left">Description</th>
                      <th className="px-4 py-2 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td className="px-4 py-3 text-zinc-700" colSpan={2}>
                          No items added
                        </td>
                      </tr>
                    ) : (
                      items.map((it, i) => (
                        <tr key={i} className="border-t">
                          <td className="px-4 py-3 text-black">
                            {it.description || "—"}
                          </td>
                          <td className="px-4 py-3 text-right text-black">
                            {(parseFloat(it.amount) || 0).toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="font-bold text-zinc-700">Amount in words</div>
                  <div className="mt-1 text-sm text-black">{amountWords}</div>
                </div>
                <div className="rounded-md border border-zinc-200 p-4">
                  <div className="flex items-center justify-between text-black text-sm">
                    <div>Sub total</div>
                    <div>₹ {subTotal.toFixed(2)}</div>
                  </div>
                  {taxType === "IGST" ? (
                    <div className="mt-1 flex items-center justify-between text-black text-sm">
                      <div>IGST ({gstRate}%)</div>
                      <div>₹ {taxValues.igst.toFixed(2)}</div>
                    </div>
                  ) : (
                    <>
                      <div className="mt-1 flex items-center justify-between text-black text-sm">
                        <div>CGST ({(gstRate / 2).toFixed(2)}%)</div>
                        <div>₹ {taxValues.cgst.toFixed(2)}</div>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-black text-sm">
                        <div>SGST ({(gstRate / 2).toFixed(2)}%)</div>
                        <div>₹ {taxValues.sgst.toFixed(2)}</div>
                      </div>
                    </>
                  )}
                  <div className="mt-2 border-t pt-2 text-sm font-semibold text-black">
                    <div className="flex items-center justify-between">
                      <div>Total</div>
                      <div>₹ {grandTotal.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {anyBank ? (
                <div className="mt-6 rounded-md border border-zinc-200 p-4">
                  <div className="text-sm font-semibold text-black">
                    Banking details
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 text-black">
                    {accHolder ? <div>Account holder: {accHolder}</div> : null}
                    {accNumber ? <div>Account number: {accNumber}</div> : null}
                    {ifsc ? <div>IFSC: {ifsc}</div> : null}
                    {bankName ? <div>Bank: {bankName}</div> : null}
                    {branch ? <div>Branch: {branch}</div> : null}
                  </div>
                </div>
              ) : null}

              <div className="mt-6 text-sm text-zinc-900">
                {contactNote} {contactValue}
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
