import { useEffect, useState } from 'react'

interface Paciente {
  id?: number;
  nombre: string;
  especialidad: string;
  edad: number;
}

function App() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [nuevoPaciente, setNuevoPaciente] = useState<Paciente>({ nombre: '', especialidad: '', edad: 0 });
  const [editandoId, setEditandoId] = useState<number | null>(null);

  const url = 'http://localhost:5212/api/pacientes';

  const fetchPacientes = async () => {
    const response = await fetch(url);
    const data = await response.json();
    setPacientes(data);
  };

  useEffect(() => { fetchPacientes(); }, []);

  // --- FUNCIÓN GUARDAR (CREAR O EDITAR) ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const metodo = editandoId ? 'PUT' : 'POST';
    const endpoint = editandoId ? `${url}/${editandoId}` : url;

    await fetch(endpoint, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editandoId ? { ...nuevoPaciente, id: editandoId } : nuevoPaciente)
    });

    setNuevoPaciente({ nombre: '', especialidad: '', edad: 0 });
    setEditandoId(null);
    fetchPacientes();
  };

  // --- FUNCIÓN ELIMINAR ---
  const eliminarPaciente = async (id: number) => {
    if (window.confirm("¿Seguro que deseas eliminar este paciente?")) {
      await fetch(`${url}/${id}`, { method: 'DELETE' });
      fetchPacientes();
    }
  };

  // --- FUNCIÓN PREPARAR EDICIÓN ---
  const prepararEdicion = (p: Paciente) => {
    setNuevoPaciente({ nombre: p.nombre, especialidad: p.especialidad, edad: p.edad });
    setEditandoId(p.id!);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-black mb-6 text-slate-700">🏥 PANEL DE CONTROL CLÍNICO</h1>

        {/* FORMULARIO */}
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <input className="border p-2 rounded" placeholder="Nombre" value={nuevoPaciente.nombre} onChange={e => setNuevoPaciente({...nuevoPaciente, nombre: e.target.value})} required />
          <input className="border p-2 rounded" placeholder="Especialidad" value={nuevoPaciente.especialidad} onChange={e => setNuevoPaciente({...nuevoPaciente, especialidad: e.target.value})} required />
          <input className="border p-2 rounded" type="number" value={nuevoPaciente.edad} onChange={e => setNuevoPaciente({...nuevoPaciente, edad: parseInt(e.target.value)})} required />
          <button className={`p-2 rounded font-bold text-white ${editandoId ? 'bg-orange-500' : 'bg-blue-600'}`}>
            {editandoId ? 'ACTUALIZAR' : 'REGISTRAR'}
          </button>
        </form>

        {/* LISTADO */}
        <div className="grid gap-4">
          {pacientes.map(p => (
            <div key={p.id} className="bg-white p-4 rounded-lg flex justify-between items-center shadow-sm border border-slate-200">
              <div>
                <h3 className="font-bold text-lg">{p.nombre}</h3>
                <p className="text-slate-500">{p.especialidad} • {p.edad} años</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => prepararEdicion(p)} className="bg-amber-100 text-amber-700 px-3 py-1 rounded-md font-bold hover:bg-amber-200">Editar</button>
                <button onClick={() => eliminarPaciente(p.id!)} className="bg-red-100 text-red-600 px-3 py-1 rounded-md font-bold hover:bg-red-200">Borrar</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;