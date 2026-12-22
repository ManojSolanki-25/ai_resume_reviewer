import { Component } from 'react'
import Button from './Button'
import Card from './Card'

export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <Card className="mx-auto mt-10 max-w-lg text-center">
        <h2 className="text-lg font-bold">Something went wrong</h2>
        <p className="mt-1 text-sm text-slate-500">{this.state.error.message}</p>
        <Button className="mt-4" onClick={() => this.setState({ error: null })}>
          Try again
        </Button>
      </Card>
    )
  }
}
