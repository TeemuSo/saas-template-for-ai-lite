import { Bot, Code, CreditCard, Database, FlaskConical, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const features = [
  {
    title: 'Authentication',
    description: 'Supabase Auth with email and password, Google sign-in, email confirmation and password reset.',
    icon: Shield,
  },
  {
    title: 'Payments',
    description: 'Stripe Checkout for one-time payments, with a signed webhook that grants access.',
    icon: CreditCard,
  },
  {
    title: 'Database security',
    description: 'Postgres with row level security. Users can read their own rows, and only the server can grant access.',
    icon: Database,
  },
  {
    title: 'Made for AI assistants',
    description: 'One AGENTS.md describes the structure and the rules, for Claude Code, Cursor and other tools.',
    icon: Bot,
  },
  {
    title: 'Tested where it matters',
    description: 'Automated tests cover payments, access control and redirects, and run on every push.',
    icon: FlaskConical,
  },
  {
    title: 'Small, typed codebase',
    description: 'Next.js, TypeScript and Tailwind CSS, with few dependencies and little to unlearn.',
    icon: Code,
  },
];

export function FeaturesSection() {
  return (
    <section className="py-20 bg-background" id="features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">The groundwork, already done</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            The parts every paid app needs, so you can start with the part only yours has.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="h-full">
              <CardHeader>
                <div className="inline-flex items-center justify-center w-12 h-12 gradient-bg rounded-lg mb-4">
                  <Icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <CardTitle className="text-xl">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
