import { supabase } from '@/lib/supabase';
import ReactMarkdown from 'react-markdown';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export const revalidate = 60;

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single();

  if (!post) {
    notFound();
  }

  // Ensure this post belongs to this site
  if (post.site_id !== process.env.NEXT_PUBLIC_SITE_ID) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Link href="/" className="text-[var(--accent)] hover:opacity-80 mb-8 inline-flex items-center font-medium transition-opacity">
        ← トップページに戻る
      </Link>
      
      <article className="glass-panel rounded-2xl shadow-2xl overflow-hidden">
        {post.thumbnail_url && (
          <div className="w-full h-80 bg-cover bg-center" style={{ backgroundImage: `url(${post.thumbnail_url})` }}></div>
        )}
        <div className="p-8 sm:p-12">
          <header className="mb-10 text-center">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight leading-tight">{post.title}</h1>
            <p className="text-[var(--accent)] font-medium">
              {new Date(post.created_at).toLocaleDateString('ja-JP')}
            </p>
          </header>
          
          <div className="prose prose-invert prose-lg max-w-none prose-a:text-[var(--accent)] hover:prose-a:opacity-80">
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </div>
        </div>
      </article>
    </div>
  );
}
