import React from 'react';
import { BsChevronLeft, BsChevronRight } from 'react-icons/bs';

const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  showPrevNext = true,
  className = '',
  size='md',
  variant = 'primary' 
}) => {

  const getPaginationRange = () => {
    const range = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        range.push(i);
      }
      return range;
    }

    if (currentPage <= 4) {
      for (let i = 1; i <= Math.min(5, totalPages); i++) {
        range.push(i);
      }
      if (totalPages > 5) range.push('...', totalPages);
    }
    else if (currentPage > totalPages - 4) {
      range.push(1, '...');
      for (let i = totalPages - 4; i <= totalPages; i++) {
        range.push(i);
      }
    }
    // Case 3: Middle pages
    else {
      range.push(1, '...');
      range.push(currentPage - 1, currentPage, currentPage + 1);
      range.push('...', totalPages);
    }

    return range;
  };

  const paginationRange = getPaginationRange();
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;

  const handlePageClick = (page) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  const handlePrevious = () => {
    if (!isFirstPage) {
      handlePageClick(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (!isLastPage) {
      handlePageClick(currentPage + 1);
    }
  };


  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav aria-label="Page navigation" className={className}>
      <ul className={`pagination pagination-${size} justify-content-center`}>
        {/* Previous Button */}
        {showPrevNext && totalPages > 5 && (
          <li className={`page-item ${isFirstPage ? "disabled" : ""}`}>
            <button
              className="page-link"
              onClick={handlePrevious}
              disabled={isFirstPage}
              aria-label="Previous page"
              title="Previous page"
            >
              <BsChevronLeft  />
            </button>
          </li>
        )}

        {/* Page Numbers */}
        {paginationRange.map((page, index) => (
          <li
            key={index}
            className={`page-item ${page === currentPage ? "active" : ""}`}
          >
            {page === '...' ? (
              <span className="page-link">
                ...
              </span>
            ) : (
              <button
                className={`page-link ${
                  page === currentPage ? `bg-${variant} border-${variant}` : ""
                }`}
                onClick={() => handlePageClick(page)}
                aria-label={`Page ${page}`}
                aria-current={page === currentPage ? "page" : undefined}
              >
                {page}
              </button>
            )}
          </li>
        ))}

        {showPrevNext && totalPages > 5 && (
          <li className={`page-item ${isLastPage ? "disabled" : ""}`}>
            <button
              className="page-link"
              onClick={handleNext}
              disabled={isLastPage}
              aria-label="Next page"
              title="Next page"
            >
              <BsChevronRight  />
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
};

export default Pagination;
