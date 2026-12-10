// Catalog → Reviews: customers' reviews wait here until you publish them.
import React, { useState } from 'react';
import { call, useLoad, Card, Badge, Empty, useToast, date, A } from './kit.jsx';

export function Reviews() {
  const toast = useToast();
  const [st, setSt] = useState('pending');
  const { data, reload } = useLoad(() => call(`/reviews?status=${st}`), [st]);
  const act = async (id, body) => { try { await call(`/reviews/${id}`, body); toast('Done'); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <>
      <div className="pagehead"><h1>Reviews</h1><span className="muted">Only published reviews appear on the product page and count for the stars.</span></div>
      <div className="tabs">{[['pending', 'Waiting'], ['approved', 'Published'], ['rejected', 'Not published'], ['', 'All']].map(([k, l]) => <button key={k} className={st === k ? 'on' : ''} onClick={() => setSt(k)}>{l}</button>)}</div>
      <Card pad={false}>
        <table className="tbl"><thead><tr><th>Product</th><th>Review</th><th>Customer</th><th>Status</th><th /></tr></thead>
          <tbody>{data?.rows.map((r) => <tr key={r.id}>
            <td><A to={`/products/${r.product_id}`}>{r.product}</A><br /><small className="muted">{date(r.created_at)}</small></td>
            <td style={{ maxWidth: 420 }}><b style={{ color: '#F5A524' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</b>{r.title_text ? <><br /><b>{r.title_text}</b></> : null}<br />{r.body}</td>
            <td>{r.name}<br /><small className="muted">{r.email}</small></td>
            <td><Badge s={r.status === 'approved' ? 'active' : r.status === 'rejected' ? 'cancelled' : 'pending'} label={data.statuses[r.status]} /></td>
            <td className="r"><div className="row" style={{ justifyContent: 'flex-end' }}>{r.status !== 'approved' ? <button className="btn primary sm" onClick={() => act(r.id, { status: 'approved' })}>Publish</button> : null}{r.status !== 'rejected' ? <button className="btn sm" onClick={() => act(r.id, { status: 'rejected' })}>Hide</button> : null}<button className="btn ghost sm" onClick={() => confirm('Delete this review?') && act(r.id, { action: 'delete' })}>Delete</button></div></td>
          </tr>)}</tbody></table>
        {data && !data.rows.length ? <Empty>No reviews here.</Empty> : null}
      </Card>
    </>
  );
}
