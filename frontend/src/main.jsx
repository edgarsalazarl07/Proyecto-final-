import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api';
import './styles.css';

const inicial = {titulo:'',detalle:'',prioridad:'1',estado:'PENDIENTE',notas:''};
const estados = {PENDIENTE:'Pendiente', EN_PROGRESO:'En progreso', COMPLETADA:'Completada'};
function App() {
  const [form,setForm] = useState(inicial);
  const [filas,setFilas] = useState([]);
  const [editId,setEditId] = useState(null);
  const [seleccion,setSeleccion] = useState(null);
  const [borrar,setBorrar] = useState(null);
  const [cargando,setCargando] = useState(true);
  const [ocupado,setOcupado] = useState(false);
  const [problema,setProblema] = useState('');
  const [aviso,setAviso] = useState('');
  const [recarga,setRecarga] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);
    setProblema('');
    api.listar(controller.signal).then(setFilas)
      .catch(e => { if (e.name !== 'AbortError') setProblema(e.message); })
      .finally(() => { if (!controller.signal.aborted) setCargando(false); });
    return () => controller.abort();
  }, [recarga]);

  function campo(e) {
    const {name,value}=e.target;
    setForm(anterior => ({...anterior,[name]:value}));
  }

  function reset() {setEditId(null);setForm(inicial);}
  async function operacion(accion) {
    setOcupado(true);setProblema('');setAviso('');
    try {await accion();} catch (e) {setProblema(e.message);} finally {setOcupado(false);}
  }
  function guardar(e) {
    e.preventDefault();
    return operacion(async () => {
      const datos={...form,prioridad:Number(form.prioridad)};
      const editando=editId!==null;
      const resultado=await (editando?api.actualizar(editId,datos):api.crear(datos));
      setFilas(anteriores => editando ? anteriores.map(x => x.id===resultado.id?resultado:x) : [resultado,...anteriores]);
      setSeleccion(resultado);reset();setAviso(editando?'Cambios guardados.':'Tarea creada.');
    });
  }
  function consultar(id, edicion=false) {
    return operacion(async () => {
      const x=await api.leer(id);
      setSeleccion(x);
      if(edicion) {setEditId(id);setForm({titulo:x.titulo,detalle:x.detalle,prioridad:String(x.prioridad),estado:x.estado,notas:x.notas});}
    });
  }
  function confirmar() {
    const id=borrar.id;
    return operacion(async () => {
      await api.eliminar(id);
      setFilas(anteriores=>anteriores.filter(x=>x.id!==id));
      if(seleccion?.id===id)setSeleccion(null);
      if(editId===id)reset();
      setBorrar(null);setAviso('Tarea eliminada.');
    });
  }
  return <>
    <header><div className="hero"><div><span>PROYECTO DE EDGAR SALAZAR</span><h1>Mis tareas</h1><p>Organiza tus pendientes, registra avances y marca lo que ya terminaste.</p></div></div></header>
    <main>
      <div className="messages" aria-live="polite">{aviso&&<p role="status">{aviso}</p>}{problema&&<p className="error" role="alert">{problema}</p>}</div>
      <div className="grid">
        <section className="panel" aria-labelledby="form-title">
          <h2 id="form-title">{editId===null?'Nueva tarea':'Editar tarea #' + editId}</h2>
          <form onSubmit={guardar}>
            <label>Título de la tarea<input name="titulo" value={form.titulo} onChange={campo} maxLength="100" required placeholder="Ej. Entregar reporte"/></label>
            <label>Descripción<textarea name="detalle" value={form.detalle} onChange={campo} maxLength="3000" rows="5" required placeholder="Ej. Revisar la documentación y subir el PDF"/></label>
            <div className="dos">
              <label>Prioridad (1 a 5)<input name="prioridad" type="number" min="1" max="5" step="1" value={form.prioridad} onChange={campo} required/></label>
              <label>Estado<select name="estado" value={form.estado} onChange={campo}>{Object.entries(estados).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
            </div>
            <label>Notas<textarea name="notas" value={form.notas} onChange={campo} maxLength="500" rows="2"/></label>
            <div className="actions"><button className="primary" disabled={ocupado}>{editId===null?'Crear tarea':'Guardar cambios'}</button>
              {editId!==null&&<button type="button" onClick={reset} disabled={ocupado}>Cancelar edición</button>}</div>
          </form>
        </section>
        <div className="stack">
          <section className="panel" aria-labelledby="lista-title">
            <div className="split"><h2 id="lista-title">Lista de tareas</h2><button onClick={()=>setRecarga(x=>x+1)} disabled={cargando||ocupado}>Actualizar lista</button></div>
            {cargando?<p role="status">Cargando tareas…</p>:!filas.length?<p>Aún no hay tareas visibles.</p>:<ul className="quotes">{filas.map(x=><li key={x.id}>
              <div><h3>{x.titulo}</h3><p>#{x.id} · Prioridad {x.prioridad} · {estados[x.estado]}</p></div>
              <div className="actions">
                <button disabled={ocupado} aria-label={'Ver '+x.titulo} onClick={()=>consultar(x.id)}>Ver</button>
                <button disabled={ocupado} aria-label={'Editar '+x.titulo} onClick={()=>consultar(x.id,true)}>Editar</button>
                <button disabled={ocupado} aria-label={'Eliminar '+x.titulo} onClick={()=>setBorrar(x)}>Eliminar</button>
              </div>
            </li>)}</ul>}
            {borrar&&<div className="confirm"><p>¿Eliminar «{borrar.titulo}» definitivamente?</p><div className="actions"><button disabled={ocupado} onClick={confirmar}>Sí, eliminar</button><button disabled={ocupado} onClick={()=>setBorrar(null)}>Conservar</button></div></div>}
          </section>
          {seleccion&&<section className="panel" aria-label="Detalle de tarea"><div className="split"><h2>Detalle #{seleccion.id}</h2><button onClick={()=>setSeleccion(null)}>Cerrar detalle</button></div><h3>{seleccion.titulo}</h3><p>Prioridad {seleccion.prioridad} · {estados[seleccion.estado]}</p><p className="pre">{seleccion.detalle}</p>{seleccion.notas&&<p className="pre">Notas: {seleccion.notas}</p>}</section>}
        </div>
      </div>
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
