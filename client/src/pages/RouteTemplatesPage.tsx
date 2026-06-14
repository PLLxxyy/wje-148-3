import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { api } from '../api';
import type { RouteTemplate } from '../types';

export default function RouteTemplatesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [templates, setTemplates] = useState<RouteTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [carModel, setCarModel] = useState('');
  const [totalSeats, setTotalSeats] = useState(3);
  const [pricePerPerson, setPricePerPerson] = useState(50);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.role === 'driver') {
      loadTemplates();
    }
  }, [user]);

  async function loadTemplates() {
    try {
      setLoading(true);
      const res = await api.getTemplates();
      setTemplates(res.templates);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '加载失败', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`确定删除模板「${name}」吗？`)) return;
    try {
      await api.deleteTemplate(id);
      showToast('删除成功', 'success');
      setTemplates(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      showToast(err instanceof Error ? err.message : '删除失败', 'error');
    }
  }

  function handleUseTemplate(tpl: RouteTemplate) {
    navigate('/create-ride', { state: { template: tpl } });
  }

  function resetForm() {
    setName('');
    setOrigin('');
    setDestination('');
    setCarModel('');
    setTotalSeats(3);
    setPricePerPerson(50);
    setDescription('');
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !origin || !destination || !carModel) {
      showToast('请填写完整的模板信息', 'error');
      return;
    }
    try {
      setSaving(true);
      await api.createTemplate({
        name: name.trim(),
        origin,
        destination,
        car_model: carModel,
        total_seats: totalSeats,
        price_per_person: pricePerPerson,
        description,
      });
      showToast('模板创建成功', 'success');
      resetForm();
      setShowCreate(false);
      loadTemplates();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '创建失败', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (user?.role !== 'driver') {
    return (
      <div className="main-content">
        <div className="empty-state">
          <div className="icon">🚫</div>
          <p>只有司机才能管理路线模板</p>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 className="page-title" style={{ margin: 0 }}>常用路线模板</h2>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
              返回
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
              + 新建模板
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading">加载中...</div>
        ) : templates.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📋</div>
            <p>还没有保存的路线模板</p>
            <p style={{ fontSize: 13, color: '#aaa', marginTop: 6 }}>发布行程时可以一键存为模板，下次直接套用</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowCreate(true)}>
              创建第一个模板
            </button>
          </div>
        ) : (
          <div className="ride-grid">
            {templates.map(tpl => (
              <div key={tpl.id} className="ride-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: 17 }}>{tpl.name}</strong>
                    <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>
                      创建于 {tpl.created_at}
                    </div>
                  </div>
                  <span style={{ fontSize: 18, fontWeight: 700, color: '#e74c3c' }}>
                    ¥{tpl.price_per_person}<small style={{ fontSize: 12, color: '#999', fontWeight: 400 }}>/人</small>
                  </span>
                </div>

                <div className="ride-card-route" style={{ marginBottom: 10 }}>
                  <div className="route-dots">
                    <div className="dot start" />
                    <div className="line" />
                    <div className="dot end" />
                  </div>
                  <div className="route-text">
                    <div className="place">{tpl.origin}</div>
                    <div className="place">{tpl.destination}</div>
                  </div>
                </div>

                <div className="ride-card-info">
                  <div className="info-item">🚗 {tpl.car_model}</div>
                  <div className="info-item seats">💺 {tpl.total_seats} 座</div>
                </div>

                {tpl.description && (
                  <div style={{ marginTop: 10, padding: '10px 12px', background: '#f8f9fc', borderRadius: 8, fontSize: 13, color: '#666' }}>
                    {tpl.description}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => handleUseTemplate(tpl)}
                  >
                    使用此模板
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleDelete(tpl.id, tpl.name)}
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreate && (
        <div className="modal-mask" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <h3>新建路线模板</h3>
              <button className="modal-close" onClick={() => setShowCreate(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleCreate}>
                <div className="form-group">
                  <label>模板名称</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="如：北京-天津 工作日早班"
                    autoFocus
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>出发地</label>
                    <input
                      type="text"
                      value={origin}
                      onChange={e => setOrigin(e.target.value)}
                      placeholder="如：北京西站"
                    />
                  </div>
                  <div className="form-group">
                    <label>目的地</label>
                    <input
                      type="text"
                      value={destination}
                      onChange={e => setDestination(e.target.value)}
                      placeholder="如：天津站"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>车型</label>
                  <input
                    type="text"
                    value={carModel}
                    onChange={e => setCarModel(e.target.value)}
                    placeholder="如：大众帕萨特"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>可载人数</label>
                    <input
                      type="number"
                      value={totalSeats}
                      onChange={e => setTotalSeats(parseInt(e.target.value, 10))}
                      min={1}
                      max={8}
                    />
                  </div>
                  <div className="form-group">
                    <label>每人费用（元）</label>
                    <input
                      type="number"
                      value={pricePerPerson}
                      onChange={e => setPricePerPerson(parseFloat(e.target.value))}
                      min={0}
                      step={1}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>行程描述（选填）</label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="补充说明，如路线偏好、是否走高速、行李要求等"
                    rows={3}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
                    {saving ? '保存中...' : '保存模板'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => { setShowCreate(false); resetForm(); }}
                  >
                    取消
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
