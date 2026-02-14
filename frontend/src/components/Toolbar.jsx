import React, { useState } from 'react';
import {
    MousePointer2,
    Type,
    StickyNote,
    Image as ImageIcon,
    PenTool,
    // Shapes
    Square,
    Circle,
    Triangle,
    Minus,
    // Actions
    Eraser,
    Undo,
    Redo,
    Trash2,
    Download,
    PaintBucket,
    MoreHorizontal
} from 'lucide-react';

const Toolbar = ({
    activeTool,
    setActiveTool,
    color,
    setColor,
    brushSize,
    setBrushSize,
    fillShape,
    setFillShape,
    onUndo,
    onRedo,
    onClear,
    onDownload
}) => {
    // Professional color palette for productivity
    const colors = [
        '#000000', // Black
        '#EF4444', // Red (Urgent)
        '#F59E0B', // Orange (Warning)
        '#10B981', // Green (Success)
        '#3B82F6', // Blue (Info)
        '#6366F1', // Indigo
        '#8B5CF6', // Purple
    ];

    return (
        <div style={{
            position: 'fixed',
            left: '20px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            zIndex: 50,
            border: '1px solid #e2e8f0',
            maxHeight: '90vh',
            overflowY: 'auto'
        }}>
            {/* Primary Productivity Tools */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                <ToolButton
                    icon={<MousePointer2 size={20} />}
                    label="Select"
                    active={activeTool === 'select'}
                    onClick={() => setActiveTool('select')}
                />
                <ToolButton
                    icon={<Type size={20} />}
                    label="Text"
                    active={activeTool === 'text'}
                    onClick={() => setActiveTool('text')}
                />
                <ToolButton
                    icon={<StickyNote size={20} />}
                    label="Note"
                    active={activeTool === 'note'}
                    onClick={() => setActiveTool('note')}
                />
            </div>

            {/* Drawing & Shapes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                <ToolButton
                    icon={<PenTool size={20} />}
                    label="Pen"
                    active={activeTool === 'brush'}
                    onClick={() => setActiveTool('brush')}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                    <ToolButton
                        icon={<Square size={18} />}
                        active={activeTool === 'rectangle'}
                        onClick={() => setActiveTool('rectangle')}
                        mini
                    />
                    <ToolButton
                        icon={<Circle size={18} />}
                        active={activeTool === 'circle'}
                        onClick={() => setActiveTool('circle')}
                        mini
                    />
                    <ToolButton
                        icon={<Triangle size={18} />}
                        active={activeTool === 'triangle'}
                        onClick={() => setActiveTool('triangle')}
                        mini
                    />
                    <ToolButton
                        icon={<Minus size={18} style={{ transform: 'rotate(-45deg)' }} />}
                        active={activeTool === 'line'}
                        onClick={() => setActiveTool('line')}
                        mini
                    />
                </div>
            </div>

            {/* Properties */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {colors.map(c => (
                        <div
                            key={c}
                            onClick={() => setColor(c)}
                            style={{
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                background: c,
                                cursor: 'pointer',
                                border: color === c ? '2px solid white' : '2px solid transparent',
                                boxShadow: color === c ? `0 0 0 2px ${c}` : 'none',
                                transition: 'all 0.2s'
                            }}
                        />
                    ))}
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        style={{ width: '20px', height: '20px', padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}
                    />
                </div>

                <div style={{ width: '100%', height: '1px', background: '#f1f5f9', margin: '4px 0' }} />

                <button
                    onClick={() => setFillShape(!fillShape)}
                    title="Fill Shape"
                    style={{
                        background: fillShape ? '#ede9fe' : 'transparent',
                        color: fillShape ? '#6366f1' : '#64748b',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%'
                    }}
                >
                    <PaintBucket size={18} />
                </button>
            </div>

            {/* Actions */}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '4px' }}>
                    <ToolButton icon={<Undo size={18} />} onClick={onUndo} mini />
                    <ToolButton icon={<Redo size={18} />} onClick={onRedo} mini />
                </div>
                <ToolButton icon={<Eraser size={20} />} active={activeTool === 'eraser'} onClick={() => setActiveTool('eraser')} />
                <ToolButton icon={<Trash2 size={20} />} onClick={onClear} danger />
                <ToolButton icon={<Download size={20} />} onClick={onDownload} />
            </div>
        </div>
    );
};

const ToolButton = ({ icon, label, active, onClick, mini, danger }) => (
    <button
        onClick={onClick}
        title={label}
        style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: mini ? '100%' : '44px',
            height: '44px',
            background: active ? (danger ? '#fee2e2' : '#ede9fe') : 'transparent',
            color: active ? (danger ? '#ef4444' : '#6366f1') : (danger ? '#ef4444' : '#64748b'),
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'all 0.2s',
        }}
    >
        {icon}
    </button>
);

export default Toolbar;
