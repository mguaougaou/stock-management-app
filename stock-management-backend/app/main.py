from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.endpoints import auth, users, products, stock_movements, reports, audit
from .core.database import init_db

app = FastAPI(
    title="Système de Gestion de Stock",
    description="Application de gestion de stock avec contrôles internes",
    version="1.0.0"
)

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

@app.on_event("startup")
async def startup_event():
    init_db()

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

app.include_router(auth.router, prefix="/api/auth", tags=["Authentification"])
app.include_router(users.router, prefix="/api/users", tags=["Utilisateurs"])
app.include_router(products.router, prefix="/api/products", tags=["Produits"])
app.include_router(stock_movements.router, prefix="/api/stock", tags=["Mouvements de Stock"])
app.include_router(reports.router, prefix="/api/reports", tags=["Rapports"])
app.include_router(audit.router, prefix="/api/audit", tags=["Audit"])
