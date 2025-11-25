
import React, { useState, useEffect } from 'react';
import { User, UserRole, DocumentStatus, CivilDocument, DocumentType } from './types';
import { Input, Button, Select } from './components/UI';
import { DocumentEditor } from './components/DocumentEditor';
import { OccurrenceForm } from './components/OccurrenceForm';
import { ATRDForm } from './components/ATRDForm';
import { InterdictionForm } from './components/InterdictionForm';
import { 
  Shield, 
  UserPlus, 
  LogIn, 
  LayoutDashboard, 
  FileText, 
  LogOut, 
  Search,
  CheckCircle,
  Clock,
  Archive,
  Menu,
  X,
  MapPin,
  Siren,
  AlertTriangle,
  Ban
} from 'lucide-react';

// --- MOCK DATA & STATE ---
// In a real app, this would be in a Context or Redux
const USERS_KEY = 'defesa_civil_users';
const DOCS_KEY = 'defesa_civil_docs';
const CURRENT_USER_KEY = 'defesa_civil_current_user';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'dashboard'>('login');
  
  // Dashboard Sub-views
  const [dashView, setDashView] = useState<'list' | 'create' | 'create_ro' | 'create_atrd' | 'create_interdiction'>('list');
  const [documents, setDocuments] = useState<CivilDocument[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load initial state
  useEffect(() => {
    const savedUser = localStorage.getItem(CURRENT_USER_KEY);
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setView('dashboard');
    }

    const savedDocs = localStorage.getItem(DOCS_KEY);
    if (savedDocs) {
      setDocuments(JSON.parse(savedDocs));
    }
  }, []);

  // --- LOGIC: SEQUENTIAL RO NUMBER ---
  const getNextRONumber = () => {
    const currentYear = new Date().getFullYear();
    const roDocs = documents.filter(doc => doc.type === DocumentType.OCORRENCIA);
    let maxNum = 0;
    // Matches "R.O. Nº 0001/2025" in the title
    const regex = new RegExp(`R.O. Nº (\\d{4})/${currentYear}`);

    roDocs.forEach(doc => {
      const match = doc.title.match(regex);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });

    const nextNum = maxNum + 1;
    // Format: 0001/YYYY
    return `${String(nextNum).padStart(4, '0')}/${currentYear}`;
  };

  // --- LOGIC: SEQUENTIAL ATRD NUMBER ---
  const getNextATRDNumber = () => {
    const currentYear = new Date().getFullYear();
    
    // Filter existing ATRD documents
    const atrdDocs = documents.filter(doc => doc.type === DocumentType.ATRD);
    
    // Find the highest number for the current year
    let maxNum = 0;
    const regex = new RegExp(`ATRD (\\d+)-${currentYear}`); // Matches "ATRD 001-2025"

    atrdDocs.forEach(doc => {
      // We assume the title starts with the number based on our save logic: `${formData.numeroATRD} - ...`
      const match = doc.title.match(regex);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });

    const nextNum = maxNum + 1;
    // Format: ATRD XXX-YYYY (e.g., ATRD 005-2025)
    return `ATRD ${String(nextNum).padStart(3, '0')}-${currentYear}`;
  };

  // --- LOGIC: SEQUENTIAL INTERDICTION NUMBER ---
  const getNextInterdictionNumber = () => {
    const currentYear = new Date().getFullYear();
    
    // Filter existing Interdiction documents
    const interdictionDocs = documents.filter(doc => doc.type === DocumentType.INTERDICAO);
    
    let maxNum = 0;
    // Regex matches "Termo de Interdição 12/2025" or similar. 
    // Title format saved: `Termo de Interdição ${formData.numero}/${formData.ano}`
    const regex = new RegExp(`Termo de Interdição (\\d+)/${currentYear}`);

    interdictionDocs.forEach(doc => {
      const match = doc.title.match(regex);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });

    const nextNum = maxNum + 1;
    // Format: XX (e.g., 01, 02)
    return String(nextNum).padStart(2, '0');
  };

  // --- HANDLERS ---

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const username = (form.elements.namedItem('username') as HTMLInputElement).value;
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find((u: User & { password: string }) => u.username === username && u.password === password);

    if (user) {
      const { password, ...safeUser } = user;
      setCurrentUser(safeUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
      setView('dashboard');
    } else {
      alert("Usuário ou senha inválidos. Caso não tenha conta, realize o cadastro.");
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fullName = (form.elements.namedItem('fullName') as HTMLInputElement).value;
    const matricula = (form.elements.namedItem('matricula') as HTMLInputElement).value;
    const role = (form.elements.namedItem('role') as HTMLSelectElement).value as UserRole;
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;

    if (!fullName || !matricula || !role || !password) return;

    const newUser = {
      id: crypto.randomUUID(),
      fullName,
      matricula,
      role,
      username: matricula, // Using matricula as login username
      password // storing plain text for this demo ONLY. Never do this in production.
    };

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    alert(`Cadastro realizado com sucesso! Seu usuário de login é sua matrícula: ${matricula}`);
    setView('login');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
    setView('login');
    setDashView('list');
  };

  const handleSaveDocument = (docData: any) => {
    const newDoc: CivilDocument = {
      id: crypto.randomUUID(),
      ...docData,
      authorId: currentUser!.id,
      authorName: currentUser!.fullName,
      status: DocumentStatus.PENDING_REVIEW,
      createdAt: new Date().toISOString()
    };
    
    const updatedDocs = [newDoc, ...documents];
    setDocuments(updatedDocs);
    localStorage.setItem(DOCS_KEY, JSON.stringify(updatedDocs));
    setDashView('list');
  };

  // --- RENDER HELPERS ---

  const getStatusColor = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.APPROVED: return 'bg-green-100 text-green-700 border-green-200';
      case DocumentStatus.PENDING_REVIEW: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case DocumentStatus.ARCHIVED: return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  // --- VIEWS ---

  if (view === 'login') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1461354464878-ad92f492a5a0?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center">
        <div className="absolute inset-0 bg-blue-900/80 backdrop-blur-sm"></div>
        
        <div className="relative z-10 w-full max-w-md p-8 bg-white rounded-2xl shadow-2xl mx-4">
          <div className="flex flex-col items-center mb-8">
            <div className="bg-orange-100 p-4 rounded-full mb-4">
              <Shield className="text-orange-600 w-12 h-12" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 text-center">Defesa Civil Mangaratiba</h1>
            <p className="text-slate-500 text-center text-sm mt-1">Portal de Gestão Digital</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input name="username" label="Matrícula / Usuário" placeholder="Digite sua matrícula" required />
            <Input name="password" label="Senha" type="password" placeholder="••••••••" required />
            <Button type="submit">
              <LogIn className="w-5 h-5 mr-2" />
              Entrar no Sistema
            </Button>
          </form>

          <div className="mt-6 text-center pt-6 border-t border-slate-100">
            <p className="text-sm text-slate-600 mb-2">Ainda não possui acesso?</p>
            <Button variant="outline" onClick={() => setView('register')}>
              <UserPlus className="w-5 h-5 mr-2" />
              Realizar Cadastro
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'register') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-full max-w-lg p-8 bg-white rounded-2xl shadow-xl mx-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Cadastro de Servidor</h2>
            <p className="text-slate-500 text-sm">Preencha os dados funcionais para solicitar acesso.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <Input name="fullName" label="Nome Completo" placeholder="Ex: João da Silva" required />
            <Input name="matricula" label="Matrícula" placeholder="Ex: 12345-6" required />
            <Select 
              name="role" 
              label="Função / Cargo" 
              options={Object.values(UserRole).map(r => ({ value: r, label: r }))}
              required 
            />
            <Input name="password" label="Senha" type="password" placeholder="Crie uma senha segura" required />
            
            <div className="pt-4 flex gap-3">
              <Button type="button" variant="outline" onClick={() => setView('login')}>Voltar</Button>
              <Button type="submit">Cadastrar</Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // --- DASHBOARD VIEW ---
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="text-orange-500" />
            <span className="font-bold text-lg">Defesa Civil</span>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="md:hidden text-slate-400">
            <X />
          </button>
        </div>
        
        <div className="p-4">
           <div className="mb-6 px-2">
             <div className="text-xs uppercase text-slate-500 font-semibold tracking-wider mb-2">Usuário</div>
             <div className="font-medium truncate">{currentUser?.fullName}</div>
             <div className="text-sm text-slate-400 truncate">{currentUser?.role}</div>
           </div>

           <nav className="space-y-1">
             <button 
               onClick={() => setDashView('list')}
               className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${dashView === 'list' ? 'bg-orange-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
             >
               <LayoutDashboard size={20} className="mr-3" />
               Painel Geral
             </button>
             <button 
                onClick={() => setDashView('create_ro')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${dashView === 'create_ro' ? 'bg-orange-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
             >
               <Siren size={20} className="mr-3" />
               Novo R.O.
             </button>
             <button 
                onClick={() => setDashView('create_atrd')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${dashView === 'create_atrd' ? 'bg-orange-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
             >
               <AlertTriangle size={20} className="mr-3" />
               Nova ATRD
             </button>
             <button 
                onClick={() => setDashView('create_interdiction')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${dashView === 'create_interdiction' ? 'bg-orange-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
             >
               <Ban size={20} className="mr-3" />
               Interdição
             </button>
             <button 
                onClick={() => setDashView('create')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${dashView === 'create' ? 'bg-orange-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
             >
               <FileText size={20} className="mr-3" />
               Outros Docs
             </button>
           </nav>
        </div>

        <div className="absolute bottom-0 w-full p-4 border-t border-slate-800">
           <button onClick={handleLogout} className="w-full flex items-center px-4 py-2 text-red-400 hover:bg-slate-800 rounded-lg transition-colors">
             <LogOut size={20} className="mr-3" />
             Sair
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center">
            <div className="font-bold text-slate-800">Defesa Civil Mangaratiba</div>
            <button onClick={() => setMobileMenuOpen(true)} className="text-slate-600">
              <Menu />
            </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          {dashView === 'create' && (
             <DocumentEditor 
                user={currentUser!} 
                onSave={handleSaveDocument} 
                onCancel={() => setDashView('list')} 
             />
          )}
          
          {dashView === 'create_ro' && (
             <OccurrenceForm
                user={currentUser!} 
                onSave={handleSaveDocument} 
                onCancel={() => setDashView('list')}
                initialNumber={getNextRONumber()}
             />
          )}

          {dashView === 'create_atrd' && (
             <ATRDForm
                user={currentUser!} 
                onSave={handleSaveDocument} 
                onCancel={() => setDashView('list')}
                initialNumber={getNextATRDNumber()}
             />
          )}

          {dashView === 'create_interdiction' && (
             <InterdictionForm
                user={currentUser!} 
                onSave={handleSaveDocument} 
                onCancel={() => setDashView('list')}
                initialNumber={getNextInterdictionNumber()}
             />
          )}

          {dashView === 'list' && (
            <div className="space-y-6">
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-800">Documentos Recentes</h1>
                    <p className="text-slate-500">Acompanhe as emissões e status dos processos.</p>
                  </div>
                  <div className="flex gap-2">
                    <Button className="w-auto px-3" onClick={() => setDashView('create_ro')}>
                        <Siren className="w-4 h-4 mr-2" />
                        R.O.
                    </Button>
                    <Button className="w-auto px-3 bg-blue-900 hover:bg-blue-800" onClick={() => setDashView('create_atrd')}>
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        ATRD
                    </Button>
                     <Button className="w-auto px-3 bg-red-600 hover:bg-red-700" onClick={() => setDashView('create_interdiction')}>
                        <Ban className="w-4 h-4 mr-2" />
                        Interdição
                    </Button>
                  </div>
               </div>

               {/* Stats Cards */}
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center">
                     <div className="bg-orange-100 p-3 rounded-full mr-4 text-orange-600">
                        <Clock size={24} />
                     </div>
                     <div>
                        <div className="text-2xl font-bold">{documents.filter(d => d.status === DocumentStatus.PENDING_REVIEW).length}</div>
                        <div className="text-sm text-slate-500">Em Análise</div>
                     </div>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center">
                     <div className="bg-green-100 p-3 rounded-full mr-4 text-green-600">
                        <CheckCircle size={24} />
                     </div>
                     <div>
                        <div className="text-2xl font-bold">{documents.filter(d => d.status === DocumentStatus.APPROVED).length}</div>
                        <div className="text-sm text-slate-500">Aprovados</div>
                     </div>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center">
                     <div className="bg-blue-100 p-3 rounded-full mr-4 text-blue-600">
                        <FileText size={24} />
                     </div>
                     <div>
                        <div className="text-2xl font-bold">{documents.length}</div>
                        <div className="text-sm text-slate-500">Total Emitido</div>
                     </div>
                  </div>
               </div>

               {/* Document List */}
               <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                     <Search className="text-slate-400" size={18} />
                     <input 
                        type="text" 
                        placeholder="Buscar por local ou ID..." 
                        className="bg-transparent border-none outline-none text-sm w-full"
                     />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                      <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-4">Documento</th>
                          <th className="px-6 py-4">Local</th>
                          <th className="px-6 py-4">Responsável</th>
                          <th className="px-6 py-4">Data</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {documents.length === 0 ? (
                           <tr>
                              <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                 <Archive className="mx-auto mb-2 opacity-50" size={32} />
                                 Nenhum documento encontrado.
                              </td>
                           </tr>
                        ) : (
                          documents.map((doc) => (
                            <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-4">
                                <div className="font-medium text-slate-900">{doc.title}</div>
                                <div className="text-xs text-slate-400">{doc.type}</div>
                              </td>
                              <td className="px-6 py-4 flex items-center gap-2">
                                <MapPin size={14} className="text-slate-400" />
                                {doc.location}
                              </td>
                              <td className="px-6 py-4">{doc.authorName}</td>
                              <td className="px-6 py-4">{new Date(doc.createdAt).toLocaleDateString('pt-BR')}</td>
                              <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(doc.status)}`}>
                                  {doc.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button className="text-blue-600 hover:text-blue-800 font-medium text-xs">Visualizar</button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
               </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
