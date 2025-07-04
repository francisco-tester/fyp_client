import { Card, CardHeader, CardTitle } from "@/components/ui/card";

function PaymentFailurePage() {
  return (
    <Card className="p-10">
      <CardHeader className="p-0">
        <CardTitle className="text-4xl">
          Payment Failed. Your payment was not completed or was cancelled.
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

export default PaymentFailurePage;
