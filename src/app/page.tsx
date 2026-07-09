import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export const revalidate = 60; // ISR: Revalidate every 60 seconds

export default async function Home() {
  const siteId = process.env.NEXT_PUBLIC_SITE_ID;
  
  if (!siteId) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center">
        <h1 className="text-3xl font-bold text-red-400 mb-4">Setup Required</h1>
        <p className="text-slate-300">
          環境変数 <code>NEXT_PUBLIC_SITE_ID</code> が設定されていません。
          Vercelの設定画面で、ダッシュボードで作成したサイトのIDを入力してください。
        </p>
      </div>
    );
  }

  // Fetch only posts belonging to this specific site
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('site_id', siteId)
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-white mb-10">最新の記事</h1>
      
      {(!posts || posts.length === 0) ? (
        <p className="text-slate-400 text-center py-20 glass-panel rounded-xl">まだ記事が投稿されていません。</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post: any) => (
            <Link href={`/posts/${post.id}`} key={post.id} className="group">
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden hover:border-[var(--accent)] hover:shadow-[0_0_15px_rgba(var(--accent),0.2)] transition-all h-full flex flex-col">
                
                {post.thumbnail_url ? (
                  <div className="h-52 w-full bg-slate-700 bg-cover bg-center" style={{ backgroundImage: `url(${post.thumbnail_url})` }}></div>
                ) : (
                  <div className="h-52 w-full bg-slate-700/50 flex items-center justify-center text-slate-500">No Image</div>
                )}
                
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-[var(--accent)] mb-2 font-medium">
                      {new Date(post.created_at).toLocaleDateString('ja-JP')}
                    </p>
                    <h3 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors line-clamp-3 leading-snug">
                      {post.title}
                    </h3>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
