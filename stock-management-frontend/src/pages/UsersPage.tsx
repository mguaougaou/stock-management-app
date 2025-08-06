import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Switch } from '../components/ui/switch'
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  AlertTriangle,
  Shield,
  Eye,
  UserCheck
} from 'lucide-react'
import { toast } from 'sonner'

interface User {
  id: string
  email: string
  full_name: string
  role: string
  is_active: boolean
  created_at: string
}

const UsersPage = () => {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    role: 'operator',
    password: '',
    is_active: true
  })

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      fetchUsers()
    }
  }, [currentUser])

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users/')
      setUsers(response.data)
    } catch (error) {
      toast.error('Erreur lors du chargement des utilisateurs')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingUser) {
        const updateData = { ...formData }
        delete (updateData as any).password
        await api.put(`/users/${editingUser.id}`, updateData)
        toast.success('Utilisateur modifié avec succès')
      } else {
        await api.post('/users/', formData)
        toast.success('Utilisateur créé avec succès')
      }
      fetchUsers()
      resetForm()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Erreur lors de la sauvegarde')
    }
  }

  const handleDelete = async (id: string) => {
    if (id === currentUser?.id) {
      toast.error('Vous ne pouvez pas supprimer votre propre compte')
      return
    }

    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        await api.delete(`/users/${id}`)
        toast.success('Utilisateur supprimé avec succès')
        fetchUsers()
      } catch (error: any) {
        toast.error(error.response?.data?.detail || 'Erreur lors de la suppression')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      email: '',
      full_name: '',
      role: 'operator',
      password: '',
      is_active: true
    })
    setEditingUser(null)
    setIsCreateDialogOpen(false)
  }

  const openEditDialog = (user: User) => {
    setFormData({
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      password: '',
      is_active: user.is_active
    })
    setEditingUser(user)
    setIsCreateDialogOpen(true)
  }

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      'admin': 'Administrateur',
      'manager': 'Gestionnaire',
      'operator': 'Opérateur',
      'auditor': 'Auditeur'
    }
    return labels[role] || role
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800'
      case 'manager': return 'bg-blue-100 text-blue-800'
      case 'operator': return 'bg-green-100 text-green-800'
      case 'auditor': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getRolePermissions = (role: string) => {
    switch (role) {
      case 'admin':
        return ['Gestion complète', 'Gestion utilisateurs', 'Audit', 'Rapports']
      case 'manager':
        return ['Approbation mouvements', 'Gestion produits', 'Rapports', 'Audit']
      case 'operator':
        return ['Création mouvements', 'Consultation produits']
      case 'auditor':
        return ['Consultation audit', 'Rapports', 'Lecture seule']
      default:
        return []
    }
  }

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Vous n'avez pas les permissions nécessaires pour accéder à cette page.
        </AlertDescription>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Gestion des Utilisateurs</h1>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="mr-2 h-4 w-4" />
              Nouvel Utilisateur
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingUser ? 'Modifier l\'Utilisateur' : 'Nouvel Utilisateur'}
              </DialogTitle>
              <DialogDescription>
                {editingUser ? 'Modifiez les informations de l\'utilisateur' : 'Créez un nouveau compte utilisateur'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="full_name">Nom complet</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="role">Rôle</Label>
                  <Select value={formData.role} onValueChange={(value) => setFormData({...formData, role: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Administrateur</SelectItem>
                      <SelectItem value="manager">Gestionnaire</SelectItem>
                      <SelectItem value="operator">Opérateur</SelectItem>
                      <SelectItem value="auditor">Auditeur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">
                    {editingUser ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'}
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required={!editingUser}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
                />
                <Label htmlFor="is_active">Compte actif</Label>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Permissions du rôle {getRoleLabel(formData.role)}:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  {getRolePermissions(formData.role).map((permission, index) => (
                    <li key={index} className="flex items-center">
                      <UserCheck className="mr-2 h-3 w-3" />
                      {permission}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Annuler
                </Button>
                <Button type="submit">
                  {editingUser ? 'Modifier' : 'Créer'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((user) => (
          <Card key={user.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{user.full_name}</CardTitle>
                <div className="flex items-center space-x-2">
                  <Badge className={getRoleBadgeColor(user.role)}>
                    {getRoleLabel(user.role)}
                  </Badge>
                  {!user.is_active && (
                    <Badge variant="secondary">Inactif</Badge>
                  )}
                </div>
              </div>
              <CardDescription>{user.email}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-sm mb-1">Permissions:</h4>
                  <div className="space-y-1">
                    {getRolePermissions(user.role).map((permission, index) => (
                      <div key={index} className="flex items-center text-sm text-gray-600">
                        <Shield className="mr-2 h-3 w-3" />
                        {permission}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="text-sm text-gray-500">
                  <p>Créé le: {new Date(user.created_at).toLocaleDateString('fr-FR')}</p>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(user)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  {user.id !== currentUser.id && (
                    <Button variant="outline" size="sm" onClick={() => handleDelete(user.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {users.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun utilisateur</h3>
            <p className="text-gray-500">
              Commencez par créer votre premier utilisateur.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Informations sur les rôles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Eye className="mr-2 h-5 w-5" />
            Guide des Rôles et Permissions
          </CardTitle>
          <CardDescription>
            Comprendre les différents niveaux d'accès dans le système
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-red-800 mb-2">Administrateur</h4>
                <p className="text-sm text-gray-600 mb-2">Accès complet au système</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Gestion des utilisateurs</li>
                  <li>• Configuration système</li>
                  <li>• Accès à tous les modules</li>
                  <li>• Rapports et audit complets</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-blue-800 mb-2">Gestionnaire</h4>
                <p className="text-sm text-gray-600 mb-2">Supervision et approbation</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Approbation des mouvements</li>
                  <li>• Gestion des produits</li>
                  <li>• Accès aux rapports</li>
                  <li>• Consultation de l'audit</li>
                </ul>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-green-800 mb-2">Opérateur</h4>
                <p className="text-sm text-gray-600 mb-2">Opérations quotidiennes</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Création de mouvements</li>
                  <li>• Consultation des produits</li>
                  <li>• Saisie des données</li>
                  <li>• Rapports de base</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-purple-800 mb-2">Auditeur</h4>
                <p className="text-sm text-gray-600 mb-2">Contrôle et vérification</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Accès en lecture seule</li>
                  <li>• Consultation de l'audit</li>
                  <li>• Rapports de conformité</li>
                  <li>• Analyse des contrôles</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default UsersPage
