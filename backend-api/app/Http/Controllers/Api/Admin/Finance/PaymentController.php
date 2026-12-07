<?php

namespace App\Http\Controllers\Api\Admin\Finance;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Invoice;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    // ១. បង្ហាញប្រវត្តិការបង់ប្រាក់
    public function index()
    {
        $payments = Payment::with('invoice.student:id,full_name_km')
            ->orderBy('payment_date', 'desc')
            ->paginate(15);

        return response()->json(['success' => true, 'data' => $payments]);
    }

    // ២. កត់ត្រាការបង់ប្រាក់ថ្មី
    public function store(Request $request)
    {
        $validated = $request->validate([
            'invoice_id' => 'required|exists:invoices,id',
            'amount_paid' => 'required|numeric|min:0',
            'payment_date' => 'required|date',
            'payment_method' => 'nullable|string',
            'reference_number' => 'nullable|string',
        ]);

        $payment = Payment::create($validated);

        // ពិនិត្យមើលថាតើបង់អស់ហើយឬនៅ (Update Invoice Status)
        $invoice = Invoice::find($request->invoice_id);
        $totalPaid = $invoice->payments()->sum('amount_paid');

        if ($totalPaid >= $invoice->total_amount) {
            $invoice->update(['status' => 'paid']);
        } elseif ($totalPaid > 0) {
            $invoice->update(['status' => 'partial']);
        }

        return response()->json(['success' => true, 'message' => 'បង់ប្រាក់ជោគជ័យ', 'data' => $payment], 201);
    }

    // ៣. បង្ហាញលម្អិតការបង់ប្រាក់
    public function show($id)
    {
        $payment = Payment::with('invoice')->findOrFail($id);
        return response()->json(['success' => true, 'data' => $payment]);
    }

    // ៤. កែប្រែព័ត៌មានបង់ប្រាក់
    public function update(Request $request, $id)
    {
        $payment = Payment::findOrFail($id);

        $validated = $request->validate([
            'amount_paid' => 'sometimes|required|numeric|min:0',
            'payment_method' => 'nullable|string',
            'reference_number' => 'nullable|string',
        ]);

        $payment->update($validated);
        return response()->json(['success' => true, 'message' => 'កែប្រែជោគជ័យ', 'data' => $payment]);
    }

    // ៥. លុបការបង់ប្រាក់
    public function destroy($id)
    {
        $payment = Payment::findOrFail($id);
        $payment->delete();
        return response()->json(['success' => true, 'message' => 'លុបការបង់ប្រាក់ជោគជ័យ']);
    }
}
