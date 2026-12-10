
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from recommendation.hybrid import get_recommendations


app = FastAPI(title="SkinMatch Recommendation API")


class RecommendationRequest(BaseModel):
    user_id: int
    candidate_product_ids: list[int] = Field(min_length=1)
    limit: int = Field(default=5, ge=1, le=50)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/recommendations")
def recommendations(request: RecommendationRequest):

    try:

        results = get_recommendations(
            user_id=request.user_id,
            candidate_product_ids=request.candidate_product_ids,
            limit=request.limit
        )

        return {
            "user_id": request.user_id,
            "count": len(results),
            "recommendations": results
        }

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
