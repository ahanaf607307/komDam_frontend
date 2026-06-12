"use client";

import React from "react";
import Button from "../../ui/button";
import { Star, MessageSquare } from "lucide-react";
import { BACKEND_URL } from "../../../utils/axios";

interface ProductReviewsProps {
  prod: any;
  ratingInput: number;
  setRatingInput: (val: number) => void;
  commentInput: string;
  setCommentInput: (val: string) => void;
  reviewSubmitError: string;
  reviewSubmitSuccess: string;
  handleReviewSubmit: (e: React.FormEvent) => void;
  submitReviewPending: boolean;
}

export default function ProductReviews({
  prod,
  ratingInput,
  setRatingInput,
  commentInput,
  setCommentInput,
  reviewSubmitError,
  reviewSubmitSuccess,
  handleReviewSubmit,
  submitReviewPending
}: ProductReviewsProps) {
  return (
    <div id="reviews-section" className="lg:col-span-2 space-y-8 text-left">
      <h2 className="text-xl font-bold font-title tracking-tight text-text-primary flex items-center gap-2">
        <MessageSquare size={20} className="text-accent-secondary" />
        Customer <span className="gradient-text">Reviews</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Submit Review Card Form (Verified purchase only) */}
        <div className="md:col-span-1 p-6 glass border border-border-color rounded-xl">
          <h3 className="text-sm font-bold text-text-primary mb-4 font-title uppercase tracking-wide">Write Review</h3>
          
          <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs font-medium">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Rating Stars</span>
              <div className="flex items-center gap-1.5 text-accent-warning">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRatingInput(star)}
                    className="p-0.5 hover:scale-110 transition-all"
                  >
                    <Star size={18} className={star <= ratingInput ? "fill-accent-warning text-accent-warning" : "text-text-muted"} />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Your Comment</span>
              <textarea
                required
                placeholder="Share your thoughts about this item..."
                rows={3}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                className="w-full bg-bg-input border border-border-color rounded-md px-3 py-2 text-xs text-text-primary focus:border-accent-primary"
              />
            </div>

            {reviewSubmitError && (
              <p className="text-[10px] font-bold text-accent-danger bg-accent-danger/5 border border-accent-danger/15 px-2 py-1.5 rounded">
                {reviewSubmitError}
              </p>
            )}

            {reviewSubmitSuccess && (
              <p className="text-[10px] font-bold text-accent-success bg-accent-success/5 border border-accent-success/15 px-2 py-1.5 rounded animate-pulse">
                {reviewSubmitSuccess}
              </p>
            )}

            <Button
              type="submit"
              disabled={submitReviewPending}
              isLoading={submitReviewPending}
              variant="purple"
              size="sm"
              className="w-full font-bold"
            >
              Submit Review
            </Button>
          </form>
        </div>

        {/* Reviews List */}
        <div className="md:col-span-2 space-y-4">
          {prod.reviews && prod.reviews.length > 0 ? (
            prod.reviews.map((rev: any) => (
              <div key={rev.id} className="p-4 bg-bg-secondary/35 border border-border-color rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {rev.user?.avatarUrl ? (
                      <img
                        src={rev.user.avatarUrl.startsWith("http") ? rev.user.avatarUrl : `${BACKEND_URL}${rev.user.avatarUrl}`}
                        alt={rev.user.name}
                        className="w-6 h-6 rounded-full object-cover border border-border-color"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-accent-secondary/20 text-accent-secondary flex items-center justify-center font-bold text-[10px]">
                        {rev.user?.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs font-semibold text-text-primary">{rev.user?.name}</span>
                  </div>
                  
                  <div className="flex items-center gap-0.5 text-accent-warning">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={10}
                        className={star <= rev.rating ? "fill-accent-warning text-accent-warning" : "text-text-muted"}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-text-secondary leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))
          ) : (
            <div className="text-center p-6 border border-dashed border-border-color rounded-xl text-text-muted text-xs">
              No customer reviews submitted yet for this product.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
