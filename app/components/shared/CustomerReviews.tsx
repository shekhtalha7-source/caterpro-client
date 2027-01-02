
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface HomepageReview {
  _id: string;
  rating: number;
  comment: string;
  customerName: string;
  packageName: string;
  createdAt: string;
}

type Status = "loading" | "error" | "ready";

export default function CustomerReviews() {
  const [reviews, setReviews] = useState<HomepageReview[]>([]);
  const [status, setStatus] = useState<Status>("loading");

  const loadReviews = useCallback(async () => {
    try {
      const data = await apiRequest<HomepageReview[]>("/reviews/latest");
      setReviews(data);
      setStatus("ready");
    } catch (error) {
      console.error("Failed to load customer reviews:", error);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadReviews();

    // Automatically check for new reviews every 30 seconds.
    const interval = setInterval(loadReviews, 30000);

    return () => clearInterval(interval);
  }, [loadReviews]);

  const box =
    "rounded-2xl border border-[#284537] bg-[#10291f] p-10 text-center text-[#b9c7c0]";

  return (
    <section
      aria-labelledby="reviews-heading"
      className="bg-[#081c15] py-20 text-[#f5f1e6]"
    >
      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}
        <div className="mb-12 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#e2bd74]">
            Customer Feedback
          </p>

          <h2
            id="reviews-heading"
            className="font-serif text-3xl font-bold sm:text-4xl"
          >
            What Our Customers Say
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-[#b9c7c0]">
            Real experiences and honest feedback from customers
            who have enjoyed our catering services.
          </p>
        </div>

        {/* Loading */}
        {status === "loading" && (
          <p role="status" className={box}>
            Loading customer reviews...
          </p>
        )}

        {/* Error */}
        {status === "error" && (
          <p role="alert" className={box}>
            Could not load customer reviews. Please try again later.
          </p>
        )}

        {/* Empty */}
        {status === "ready" && reviews.length === 0 && (
          <div className={box}>
            <p className="font-serif text-xl font-semibold text-[#f5f1e6]">
              No reviews yet
            </p>
            <p className="mt-2">
              Customer reviews will appear here after they share
              their experiences.
            </p>
          </div>
        )}

        {/* Dynamic Reviews */}
        {status === "ready" && reviews.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="flex h-full flex-col rounded-2xl border border-[#284537] bg-[#10291f] p-7 transition duration-300 hover:border-[#e2bd74]"
              >
                {/* Rating */}
                <div
                  className="mb-4 flex gap-1 text-xl text-[#e2bd74]"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <span key={index}>
                      {index < review.rating ? "★" : "☆"}
                    </span>
                  ))}
                </div>

                {/* Comment */}
                <p className="flex-1 leading-7 text-[#d1d9d3]">
                  &ldquo;{review.comment}&rdquo;
                </p>

                {/* Customer and Package */}
                <div className="mt-6 border-t border-[#284537] pt-5">
                  <h3 className="font-semibold text-[#f5f1e6]">
                    {review.customerName}
                  </h3>

                  <p className="mt-1 text-sm text-[#e2bd74]">
                    {review.packageName}
                  </p>

                  <p className="mt-2 text-xs text-[#91a69a]">
                    {new Date(review.createdAt).toLocaleDateString(
                      "en-BD",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
