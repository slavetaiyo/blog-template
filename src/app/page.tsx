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
    <div className="bg-[#030303] min-h-screen">
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-200">r/JapaneseNews</h1>
          <div className="text-sm text-gray-400">HOT POSTS</div>
        </div>
        
        {(!posts || posts.length === 0) ? (
          <p className="text-gray-500 text-center py-20 bg-[#1a1a1b] border border-[#343536] rounded">まだスレッドがありません。</p>
        ) : (
          <div className="flex flex-col space-y-3">
            {posts.map((post: any) => {
              // Parse JSON if possible to get comment count
              let commentCount = 0;
              let opUsername = "anonymous";
              try {
                const parsed = JSON.parse(post.content);
                commentCount = parsed.comments ? parsed.comments.length : 0;
                opUsername = parsed.op_username || "anonymous";
              } catch (e) {}

              return (
                <Link href={`/posts/${post.id}`} key={post.id} className="block hover:border-gray-500 border border-[#343536] bg-[#1a1a1b] rounded cursor-pointer transition-colors">
                  <div className="flex">
                    {/* Upvote column */}
                    <div className="w-10 bg-[#1a1a1b] flex flex-col items-center py-2 rounded-l border-r border-[#343536]">
                      <svg className="w-6 h-6 text-gray-500 hover:text-orange-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4l8 10h-5v6h-6v-6H4z"/></svg>
                      <span className="text-sm font-bold text-gray-300 my-1">{Math.floor(Math.random() * 500) + 50}</span>
                      <svg className="w-6 h-6 text-gray-500 hover:text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 20l-8-10h5V4h6v6h5z"/></svg>
                    </div>
                    
                    {/* Content column */}
                    <div className="p-3 flex-grow">
                      <div className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                        <span className="font-bold hover:underline text-gray-300">r/JapaneseNews</span>
                        <span>•</span>
                        <span>Posted by u/{opUsername}</span>
                        <span>•</span>
                        <span>{new Date(post.created_at).toLocaleTimeString('ja-JP')}</span>
                      </div>
                      <h3 className="text-lg font-medium text-gray-100 mb-2 leading-snug">
                        {post.title}
                      </h3>
                      <div className="flex items-center text-xs text-gray-400 font-bold gap-4">
                        <div className="flex items-center gap-1 hover:bg-[#272729] p-1 rounded">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                          {commentCount} Comments
                        </div>
                        <div className="flex items-center gap-1 hover:bg-[#272729] p-1 rounded">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path></svg>
                          Share
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
