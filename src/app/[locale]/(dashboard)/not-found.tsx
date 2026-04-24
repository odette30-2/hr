import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg items-center justify-center py-20">
      <Card>
        <div className="flex flex-col items-center text-center">
          <p className="text-6xl font-bold text-gray-200">404</p>
          <h2 className="mt-4 text-lg font-bold text-gray-900">
            Page introuvable
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            La page demandée n&apos;existe pas ou a été déplacée.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 rounded-md bg-blue-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-600"
          >
            Retour au tableau de bord
          </Link>
        </div>
      </Card>
    </div>
  );
}
