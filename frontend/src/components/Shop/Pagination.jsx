const Pagination = ({ totalPages, currentPage, onChange }) =>
  totalPages > 1 ? (
    <nav className="join mt-8 flex justify-center" aria-label="Pages">
      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
        <button
          key={page}
          onClick={() => onChange(page)}
          aria-label={`Page ${page}`}
          aria-current={page === currentPage ? "page" : undefined}
          className={`btn join-item ${page === currentPage ? "btn-primary" : ""}`}
        >
          {page}
        </button>
      ))}
    </nav>
  ) : null;

export default Pagination;
