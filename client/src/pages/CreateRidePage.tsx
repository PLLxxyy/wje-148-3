import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { api } from '../api';
import type { RouteTemplate } from '../types';

export default function CreateRidePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as { template?: RouteTemplate } | null;

  const [origin, setOrigin] = useState(state?.template?.origin || '');
  const [destination, setDestination] = useState(state?.template?.destination || '');
  const [departureTime, setDepartureTime] = useState('');
  const [carModel, setCarModel] = useState(state?.template?.car_model || '');
  const [totalSeats, setTotalSeats] = useState(state?.template?.total_seats || 3);
  const [pricePerPerson, setPricePerPerson] = useState(state?.template?.price_per_person || 50);
  const [description, setDescription] = useState(state?.template?.description || '');
  const [loading, setLoading] = useState(false);

  const [templates, setTemplates] = useState<RouteTemplate[]>([]);
  const [showTemplatePanel, setShowTemplatePanel] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  useEffect(() => {
    if (user?.role === 'driver') {
      loadTemplates();
    }
  }, [user]);

  async function loadTemplates() {
    try {
      setLoadingTemplates(true);
      const res = await api.getTemplates();
      setTemplates(res.templates);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '加载模板失败', 'error');
    } finally {
      setLoadingTemplates(false);
    }
  }

  function applyTemplate(tpl: RouteTemplate) {
    setOrigin(tpl.origin);
    setDestination(tpl.destination);
    setCarModel(tpl.car_model);
    setTotalSeats(tpl.total_seats);
    setPricePerPerson(tpl.price_per_person);
    setDescription(tpl.description);
    setShowTemplatePanel(false);
    showToast(`已套用模板「${tpl.name}」`, 'success');
  }

  async function handleSaveTemplate() {
    if (!templateName.trim()) {
      showToast('请输入模板名称', 'error');
      return;
    }
    if (!origin || !destination || !carModel) {
      showToast('出发地、目的地、车型不能为空', 'error');
      return;
    }
    try {
      setSavingTemplate(true);
      await api.createTemplate({
        name: templateName.trim(),
        origin,
        destination,
        car_model: carModel,
        total_seats: totalSeats,
        price_per_person: pricePerPerson,
        description,
      });
      showToast('模板保存成功', 'success');
      setTemplateName('');
      setShowSaveDialog(false);
      loadTemplates();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '保存失败', 'error');
    } finally {
      setSavingTemplate(false);
    }
  }

  if (user?.role !== 'driver') {
    return (
      <div className="main-content">
        <div className="empty-state">
          <div className="icon">🚫</div>
          <p>只有司机才能发布行程</p>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!origin || !destination || !departureTime || !carModel) {
      showToast('请填写完整的行程信息', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.createRide({
        origin,
        destination,
        departure_time: departureTime,
        car_model: carModel,
        total_seats: totalSeats,
        price_per_person: pricePerPerson,
        description,
      });
      showToast('行程发布成功', 'success');
      navigate(`/ride/${res.ride.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '发布失败', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="main-content">
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 className="page-title" style={{ margin: 0 }}>发布新行程</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/route-templates" className="btn btn-secondary" style={{ fontSize: 13, padding: '6px 12px' }}>
              管理模板
            </Link>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowTemplatePanel(true)}
              style={{ fontSize: 13, padding: '6px 12px' }}
            >
              选择模板
            </button>
          </div>
        </div>

        <div className="detail-card">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>出发地</label>
                <input
                  type="text"
                  value={origin}
                  onChange={e => setOrigin(e.target.value)}
                  placeholder="如：北京西站"
                  required
                />
              </div>
              <div className="form-group">
                <label>目的地</label>
                <input
                  type="text"
                  value={destination}
                  onChange={e => setDestination(e.target.value)}
                  placeholder="如：天津站"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>出发时间</label>
              <input
                type="datetime-local"
                value={departureTime}
                onChange={e => setDepartureTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>车型</label>
              <input
                type="text"
                value={carModel}
                onChange={e => setCarModel(e.target.value)}
                placeholder="如：大众帕萨特"
                required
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
                  required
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
                  required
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

            <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? '发布中...' : '发布行程'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowSaveDialog(true)}
              >
                存为模板
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
                取消
              </button>
            </div>
          </form>
        </div>
      </div>

      {showTemplatePanel && (
        <div className="modal-mask" onClick={() => setShowTemplatePanel(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>选择常用模板</h3>
              <button className="modal-close" onClick={() => setShowTemplatePanel(false)}>×</button>
            </div>
            <div className="modal-body">
              {loadingTemplates ? (
                <div className="loading" style={{ padding: 30 }}>加载中...</div>
              ) : templates.length === 0 ? (
                <div className="empty-state" style={{ padding: 30 }}>
                  <div className="icon">📋</div>
                  <p>暂无常用模板</p>
                  <Link
                    to="/route-templates"
                    className="btn btn-primary"
                    style={{ marginTop: 8 }}
                    onClick={() => setShowTemplatePanel(false)}
                  >
                    去管理
                  </Link>
                </div>
              ) : (
                <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                  {templates.map(tpl => (
                    <div
                      key={tpl.id}
                      className="ride-card"
                      style={{ cursor: 'pointer', marginBottom: 8 }}
                      onClick={() => applyTemplate(tpl)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: 16 }}>{tpl.name}</strong>
                        <span style={{ fontSize: 13, color: '#888' }}>¥{tpl.price_per_person}/人 · {tpl.total_seats}座</span>
                      </div>
                      <div style={{ marginTop: 6, color: '#555' }}>
                        📍 {tpl.origin} → {tpl.destination}
                      </div>
                      <div style={{ marginTop: 4, fontSize: 13, color: '#888' }}>
                        🚗 {tpl.car_model}
                      </div>
                      {tpl.description && (
                        <div style={{ marginTop: 4, fontSize: 13, color: '#666' }}>
                          {tpl.description}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showSaveDialog && (
        <div className="modal-mask" onClick={() => setShowSaveDialog(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>保存为常用模板</h3>
              <button className="modal-close" onClick={() => setShowSaveDialog(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>模板名称</label>
                <input
                  type="text"
                  value={templateName}
                  onChange={e => setTemplateName(e.target.value)}
                  placeholder="如：北京到天津早班"
                  autoFocus
                />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={handleSaveTemplate}
                  disabled={savingTemplate}
                >
                  {savingTemplate ? '保存中...' : '保存'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowSaveDialog(false)}
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
