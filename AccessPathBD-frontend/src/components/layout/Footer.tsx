export function Footer() {
  return (
    <footer className="mt-16 border-t border-line py-6 text-center text-xs text-muted">
      <p>
        AccessPath BD is a community project. Information is reported by people and checked by moderators, so
        conditions can change. Always confirm with the venue before you travel.
      </p>
      <p className="mt-3">
        © {new Date().getFullYear()} AccessPath BD.
        All rights reserved.
      </p>
    </footer>
  );
}
