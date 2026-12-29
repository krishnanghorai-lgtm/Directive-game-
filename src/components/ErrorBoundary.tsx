import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'অজানা ত্রুটি ঘটেছে।',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Antorale Runtime Error:', error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0d0e11] px-6 text-center text-[#ece8df]">
          <h1 className="font-display text-3xl font-bold text-[#f4efe4]">অন্তরালে</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#cfc8ba]">
            দুঃখিত, তদন্ত চলাকালীন একটি অপ্রত্যাশিত ত্রুটি দেখা দিয়েছে। আপনার সংরক্ষিত অগ্রগতি নিরাপদ রয়েছে।
          </p>
          <p className="mt-2 font-mono text-xs text-[#9b9588]">{this.state.message}</p>
          <button
            onClick={this.handleReload}
            className="mt-6 min-h-[46px] rounded-md bg-[#b59352] px-6 py-2.5 text-sm font-semibold text-[#0d0e11] transition hover:bg-[#cba764] cursor-pointer"
          >
            অ্যাপ পুনরায় চালু করুন
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
