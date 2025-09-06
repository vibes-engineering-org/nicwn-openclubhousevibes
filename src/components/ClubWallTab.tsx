"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Pin, MessageCircle } from "lucide-react";

interface ClubPost {
  id: string;
  author: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
  pinnedAt?: string;
}

interface ClubWallTabProps {
  userAddress: string;
}

export function ClubWallTab({ userAddress }: ClubWallTabProps) {
  const [posts, setPosts] = useState<ClubPost[]>([]);
  const [newPost, setNewPost] = useState("");
  const [wantToPin, setWantToPin] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = () => {
    const stored = localStorage.getItem("clubhouse-posts");
    if (stored) {
      const parsedPosts = JSON.parse(stored);
      // Sort posts: pinned first, then by creation date (newest first)
      const sortedPosts = parsedPosts.sort((a: ClubPost, b: ClubPost) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setPosts(sortedPosts);
    }
  };

  const createPost = async () => {
    if (!newPost.trim() || newPost.length > 300) return;
    
    setIsPosting(true);

    try {
      // If user wants to pin, simulate payment verification
      if (wantToPin) {
        // In a real implementation, this would verify the $OPEN token payment
        // For now, we'll simulate it
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate payment verification
      }

      const post: ClubPost = {
        id: crypto.randomUUID(),
        author: userAddress,
        content: newPost,
        isPinned: wantToPin,
        createdAt: new Date().toISOString(),
        pinnedAt: wantToPin ? new Date().toISOString() : undefined
      };

      let updatedPosts = [...posts];

      // If this post is pinned, unpin any existing pinned post
      if (wantToPin) {
        updatedPosts = updatedPosts.map(p => ({ ...p, isPinned: false, pinnedAt: undefined }));
      }

      updatedPosts.unshift(post);

      // Sort posts: pinned first, then by creation date (newest first)
      const sortedPosts = updatedPosts.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

      setPosts(sortedPosts);
      localStorage.setItem("clubhouse-posts", JSON.stringify(sortedPosts));

      setNewPost("");
      setWantToPin(false);
    } catch (error) {
      console.error("Error creating post:", error);
    } finally {
      setIsPosting(false);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      return "today";
    } else if (diffDays === 2) {
      return "yesterday";
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const charactersLeft = 300 - newPost.length;
  const canPost = newPost.trim().length > 0 && newPost.length <= 300;

  return (
    <div className="space-y-6">
      {/* Create Post Section */}
      <Card>
        <CardHeader>
          <CardTitle>Club Wall</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Textarea
              placeholder="Share your thoughts with the club..."
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              rows={3}
              maxLength={300}
            />
            <div className="flex items-center justify-between text-sm">
              <span className={`${charactersLeft < 50 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                {charactersLeft} characters left
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="pin-post"
                checked={wantToPin}
                onChange={(e) => setWantToPin(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="pin-post" className="text-sm">
                Pin this post (costs 1 $OPEN)
              </label>
            </div>
          </div>

          <Button 
            onClick={createPost} 
            disabled={!canPost || isPosting}
            className="w-full"
          >
            {isPosting ? "Posting..." : wantToPin ? "Post & Pin (1 $OPEN)" : "Post"}
          </Button>
        </CardContent>
      </Card>

      {/* Posts List */}
      <div className="space-y-4">
        {posts.map((post) => (
          <Card key={post.id} className={post.isPinned ? "border-yellow-200 bg-yellow-50/50" : ""}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{formatAddress(post.author)}</span>
                    {post.isPinned && (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Pin className="w-3 h-3" />
                        Pinned
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(post.createdAt)}
                    {post.isPinned && post.pinnedAt && (
                      <> • Pinned {formatDate(post.pinnedAt)}</>
                    )}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{post.content}</p>
            </CardContent>
          </Card>
        ))}

        {posts.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="space-y-2">
                <MessageCircle className="w-12 h-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground">No posts yet. Start the conversation!</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}