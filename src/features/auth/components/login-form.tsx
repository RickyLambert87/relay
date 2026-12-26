"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const loginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const [socialPending, setSocialPending] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const signInSocial = async (provider: "github" | "google") => {
    setSocialPending(true);
    try {
      await authClient.signIn.social(
        {
          provider,
          callbackURL: "/workflows",
        },
        {
          onError: (ctx) => {
            toast.error(
              ctx.error.message || `${provider} sign-in is not configured`,
            );
            setSocialPending(false);
          },
        },
      );
    } catch {
      toast.error("Something went wrong");
      setSocialPending(false);
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    await authClient.signIn.email(
      {
        email: values.email,
        password: values.password,
        callbackURL: "/workflows",
      },
      {
        onSuccess: () => {
          router.push("/workflows");
        },
        onError: (ctx) => {
          toast.error(ctx.error.message);
        },
      },
    );
  };

  const isPending = form.formState.isSubmitting || socialPending;

  return (
    <div className="flex flex-col gap-6">
      <Card className="border-[var(--console-umber)] border-t-[3px] border-t-primary bg-[var(--console-walnut)] shadow-[0_20px_44px_rgba(0,0,0,0.55)]">
        <CardHeader className="text-center">
          <CardTitle className="font-display text-2xl">
            Console Sign In
          </CardTitle>
          <CardDescription>
            Unlock your local &amp; cloud automation deck
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid gap-5">
                <div className="grid gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-[11px] uppercase">
                          Email
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="you@console.local"
                            className="bg-background"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-[11px] uppercase">
                          Password
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="••••••••"
                            className="bg-background"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="min-h-[42px] w-full font-bold"
                    disabled={isPending}
                  >
                    Unlock Console
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    onClick={() => signInSocial("github")}
                    variant="outline"
                    className="min-h-[40px] w-full"
                    type="button"
                    disabled={isPending}
                  >
                    <Image
                      alt="GitHub"
                      src="/logos/github.svg"
                      width={16}
                      height={16}
                    />
                    GitHub
                  </Button>
                  <Button
                    onClick={() => signInSocial("google")}
                    variant="outline"
                    className="min-h-[40px] w-full"
                    type="button"
                    disabled={isPending}
                  >
                    <Image
                      alt="Google"
                      src="/logos/google.svg"
                      width={16}
                      height={16}
                    />
                    Google
                  </Button>
                </div>
                <div className="text-center text-sm text-muted-foreground">
                  New to Relay?{" "}
                  <Link
                    href="/signup"
                    className="font-medium text-primary underline underline-offset-4"
                  >
                    Create account
                  </Link>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
