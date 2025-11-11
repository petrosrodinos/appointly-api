export interface RatingsBreakdown {
    punctuality: number;
    friendliness: number;
    professionalism: number;
    experience: number;
    trustworthiness: number;
}

export interface ProviderAverageRating {
    average_rating: number;
    total_ratings: number;
    ratings_breakdown: RatingsBreakdown;
    ratings_landing_sentiment?: string;
    ratings_average: Record<string, number>;
}

