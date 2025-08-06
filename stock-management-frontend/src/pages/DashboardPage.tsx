import { useState, useEffect } from 'react'
import { api } from '../services/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Alert, AlertDescription } from '../components/ui/alert'
import { 
  Package, 
  TrendingUp, 
  AlertTriangle, 
  Clock,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Settings
} from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

interface DashboardData {
  summary: {
    total_products: number
    total_value: number
    low_stock_count: number
    pending_movements_count: number
  }
  low_stock_products: any[]
  pending_movements: any[]
  movements_by_type: Record<string, number>
  top_products: any[]
  recent_movements: any[]
}

const DashboardPage = () => {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/reports/dashboard')
      setData(response.data)
    } catch (error: any) {
      setError('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  const getMovementTypeIcon = (type: string) => {
    switch (type) {
      case 'in': return <ArrowUp className="h-4 w-4 text-green-600" />
      case 'out': return <ArrowDown className="h-4 w-4 text-red-600" />
      case 'transfer': return <RotateCcw className="h-4 w-4 text-blue-600" />
      case 'adjustment': return <Settings className="h-4 w-4 text-yellow-600" />
      default: return <Package className="h-4 w-4" />
    }
  }

  const getMovementTypeLabel = (type: string) => {
    switch (type) {
      case 'in': return 'Entrée'
      case 'out': return 'Sortie'
      case 'transfer': return 'Transfert'
      case 'adjustment': return 'Ajustement'
      default: return type
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600">En attente</Badge>
      case 'approved':
        return <Badge variant="outline" className="text-green-600">Approuvé</Badge>
      case 'rejected':
        return <Badge variant="outline" className="text-red-600">Rejeté</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!data) return null

  const movementChartData = Object.entries(data.movements_by_type).map(([type, count]) => ({
    name: getMovementTypeLabel(type),
    value: count
  }))

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord</h1>
        <Button onClick={fetchDashboardData} variant="outline">
          <RotateCcw className="mr-2 h-4 w-4" />
          Actualiser
        </Button>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Produits</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary.total_products}</div>
            <p className="text-xs text-muted-foreground">
              Produits en stock
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valeur Totale</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary.total_value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</div>
            <p className="text-xs text-muted-foreground">
              Valeur de l'inventaire
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock Faible</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{data.summary.low_stock_count}</div>
            <p className="text-xs text-muted-foreground">
              Produits à réapprovisionner
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Attente</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{data.summary.pending_movements_count}</div>
            <p className="text-xs text-muted-foreground">
              Mouvements à approuver
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique des mouvements */}
        <Card>
          <CardHeader>
            <CardTitle>Mouvements par Type</CardTitle>
            <CardDescription>Répartition des mouvements récents</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={movementChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {movementChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Produits les plus mouvementés */}
        <Card>
          <CardHeader>
            <CardTitle>Produits les Plus Actifs</CardTitle>
            <CardDescription>Top 5 des produits avec le plus de mouvements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.top_products.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-gray-500">{item.product.sku}</p>
                  </div>
                  <Badge variant="secondary">{item.total_quantity} unités</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alertes stock faible */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5 text-orange-500" />
              Alertes Stock Faible
            </CardTitle>
            <CardDescription>Produits nécessitant un réapprovisionnement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.low_stock_products.slice(0, 5).map((product) => (
                <div key={product.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-gray-600">{product.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-orange-600">{product.quantity}</p>
                    <p className="text-xs text-gray-500">Min: {product.min_quantity}</p>
                  </div>
                </div>
              ))}
              {data.low_stock_products.length === 0 && (
                <p className="text-gray-500 text-center py-4">Aucune alerte de stock faible</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Mouvements en attente */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="mr-2 h-5 w-5 text-blue-500" />
              Mouvements en Attente
            </CardTitle>
            <CardDescription>Mouvements nécessitant une approbation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.pending_movements.slice(0, 5).map((movement) => (
                <div key={movement.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    {getMovementTypeIcon(movement.movement_type)}
                    <div>
                      <p className="font-medium">{getMovementTypeLabel(movement.movement_type)}</p>
                      <p className="text-sm text-gray-600">{movement.quantity} unités</p>
                    </div>
                  </div>
                  {getStatusBadge(movement.status)}
                </div>
              ))}
              {data.pending_movements.length === 0 && (
                <p className="text-gray-500 text-center py-4">Aucun mouvement en attente</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mouvements récents */}
      <Card>
        <CardHeader>
          <CardTitle>Mouvements Récents</CardTitle>
          <CardDescription>Dernières activités de stock</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.recent_movements.map((movement) => (
              <div key={movement.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  {getMovementTypeIcon(movement.movement_type)}
                  <div>
                    <p className="font-medium">{getMovementTypeLabel(movement.movement_type)}</p>
                    <p className="text-sm text-gray-600">
                      {movement.quantity} unités - {new Date(movement.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
                {getStatusBadge(movement.status)}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default DashboardPage
