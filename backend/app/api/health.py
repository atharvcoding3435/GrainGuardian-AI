from fastapi import APIRouter

router = APIRouter(prefix="/health", tags=["health"])


@router.get("")
def health() -> dict[str, str]:
    """Backend health check endpoint."""
    return {"status": "ok", "service": "grainguardian-ai"}
