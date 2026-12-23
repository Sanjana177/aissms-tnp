import Button from '../../components/Button';
import { EmptyState } from '../../components/Feedback';

export default function NotFound() {
  return (
    <div className="py-16">
      <title>Page not found | AISSMS COE Placement Portal</title>
      <EmptyState title="This page does not exist">
        <p>The link may be old or mistyped.</p>
        <Button to="/" className="mt-5">Go to the home page</Button>
      </EmptyState>
    </div>
  );
}
